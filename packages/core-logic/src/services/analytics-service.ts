import type {
  AnalyticsMetricsSummary,
  AnalyticsPeriod,
  AnalyticsTrendsData,
  CategoryDistributionItem,
  CommuteHotspotItem,
  TrajectoryDayData,
} from "../components/analytics-trends/types";
import { CURRENCY_BUDGET_CONFIG, DEFAULT_CURRENCY } from "../constants/budget-configs";
import { CATEGORY_LIST } from "../constants/expense-categories";
import { supabase } from "../lib/supabase";
import type { CurrencyCode } from "../lib/utils/format-currency";
import { formatValidationErrors } from "../lib/utils/format-errors";
import type { ExpenseCategoryType, SavedSpot, Transaction, UserProfile } from "../types/database";
import type { ServiceResponse } from "../types/response";

export interface FetchAnalyticsTrendsOptions {
  userId: string;
  period?: AnalyticsPeriod;
  currency?: CurrencyCode;
}

interface PeriodDateRanges {
  startDate: Date;
  endDate: Date;
  prevStartDate: Date;
  prevEndDate: Date;
  periodLabel: string;
  daysInPeriod: number;
  mondayOfWeek: Date;
}

/**
 * Calculates start, end, and previous comparison date ranges for each period.
 */
function getPeriodDateRanges(period: AnalyticsPeriod, now = new Date()): PeriodDateRanges {
  // Compute Monday of the current week as standard financial baseline
  const currentDay = now.getDay(); // 0 is Sunday, 1 is Monday...
  const distanceToMonday = (currentDay + 6) % 7;
  const mondayOfWeek = new Date(now);
  mondayOfWeek.setDate(now.getDate() - distanceToMonday);
  mondayOfWeek.setHours(0, 0, 0, 0);

  if (period === "DAY") {
    const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const prevStartDate = new Date(startDate);
    prevStartDate.setDate(prevStartDate.getDate() - 1);
    const prevEndDate = new Date(endDate);
    prevEndDate.setDate(prevEndDate.getDate() - 1);

    return {
      startDate,
      endDate,
      prevStartDate,
      prevEndDate,
      periodLabel: "Today",
      daysInPeriod: 1,
      mondayOfWeek,
    };
  }

  if (period === "MONTH") {
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const prevStartDate = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
    const prevEndDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const daysInMonth = endDate.getDate();

    return {
      startDate,
      endDate,
      prevStartDate,
      prevEndDate,
      periodLabel: `${daysInMonth} days`,
      daysInPeriod: daysInMonth,
      mondayOfWeek,
    };
  }

  if (period === "YEAR") {
    const startDate = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    const endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);

    const prevStartDate = new Date(now.getFullYear() - 1, 0, 1, 0, 0, 0, 0);
    const prevEndDate = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);

    return {
      startDate,
      endDate,
      prevStartDate,
      prevEndDate,
      periodLabel: "12 months",
      daysInPeriod: 365,
      mondayOfWeek,
    };
  }

  // Default: WEEK (Monday to Sunday)
  const sundayOfWeek = new Date(mondayOfWeek);
  sundayOfWeek.setDate(mondayOfWeek.getDate() + 6);
  sundayOfWeek.setHours(23, 59, 59, 999);

  const prevMonday = new Date(mondayOfWeek);
  prevMonday.setDate(mondayOfWeek.getDate() - 7);
  const prevSunday = new Date(sundayOfWeek);
  prevSunday.setDate(sundayOfWeek.getDate() - 7);

  return {
    startDate: mondayOfWeek,
    endDate: sundayOfWeek,
    prevStartDate: prevMonday,
    prevEndDate: prevSunday,
    periodLabel: "7 days",
    daysInPeriod: 7,
    mondayOfWeek,
  };
}

/**
 * Human-readable fallback labels for expense categories.
 */
function getCategoryLabel(category: ExpenseCategoryType | string): string {
  switch (category) {
    case "FOOD_AND_BEVERAGE":
      return "Food & Beverage";
    case "TRANSPORTATION":
      return "Transportation";
    case "HOUSING_AND_UTILITIES":
      return "Housing & Utilities";
    case "EDUCATION":
      return "Education";
    case "HEALTHCARE":
      return "Healthcare";
    case "ENTERTAINMENT":
      return "Entertainment";
    case "SHOPPING":
      return "Shopping";
    case "FINANCIAL":
      return "Financial";
    case "OTHER":
    default:
      return "Others";
  }
}

/**
 * Category color palette for distribution breakdown (zinc / theme consistent).
 */
const CATEGORY_CHART_COLORS: Record<string, string> = {
  FOOD_AND_BEVERAGE: "#09090b",
  TRANSPORTATION: "#3f3f46",
  ENTERTAINMENT: "#71717a",
  SHOPPING: "#a1a1aa",
  HOUSING_AND_UTILITIES: "#8b5cf6",
  EDUCATION: "#3b82f6",
  HEALTHCARE: "#ef4444",
  FINANCIAL: "#6366f1",
  OTHER: "#d4d4d8",
};

/**
 * Fetches and computes live real-time analytics data directly from Supabase tables:
 * - `users`: profile limits and preferred currency
 * - `transactions`: real financial expense records and categorization
 * - `saved_spots`: verified user geofence hotspots and visit counts
 */
export async function getAnalyticsTrendsData({
  userId,
  period = "WEEK",
  currency = DEFAULT_CURRENCY,
}: FetchAnalyticsTrendsOptions): Promise<ServiceResponse<AnalyticsTrendsData>> {
  try {
    const now = new Date();
    const dateRanges = getPeriodDateRanges(period, now);

    // If userId is missing, return zeroed data structure
    if (!userId) {
      const defaultCap = CURRENCY_BUDGET_CONFIG[currency]?.defaultDailyCap ?? 100000;
      return {
        success: true,
        message: "No user authenticated; returning empty baseline.",
        data: {
          period,
          currency,
          metrics: {
            totalCommute: 0,
            commuteTrendPercent: 0,
            isCommuteTrendUp: true,
            avgDailySpend: 0,
            dailyCap: defaultCap,
            isUnderCap: true,
          },
          trajectory: {
            capAmount: defaultCap,
            days: [],
          },
          distribution: {
            totalSpend: 0,
            periodLabel: dateRanges.periodLabel,
            activeCategoriesCount: 0,
            categories: [],
          },
          hotspots: {
            timeframeLabel: `Past ${dateRanges.periodLabel}`,
            items: [],
          },
        },
      };
    }

    // 1. Parallel Supabase queries across users, current period transactions, previous period transactions, and saved_spots
    const [profileRes, currentTxRes, prevTxRes, spotsRes] = await Promise.all([
      supabase
        .from("users")
        .select("preferred_currency, daily_limit, weekly_limit, monthly_limit")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("transactions")
        .select(
          "id, amount, category, spot_id, transaction_time, spot:saved_spots(id, spot_name, radius_meters, address, visit_count)"
        )
        .eq("user_id", userId)
        .gte("transaction_time", dateRanges.startDate.toISOString())
        .lte("transaction_time", dateRanges.endDate.toISOString())
        .is("deleted_at", null),
      supabase
        .from("transactions")
        .select("amount, category")
        .eq("user_id", userId)
        .gte("transaction_time", dateRanges.prevStartDate.toISOString())
        .lte("transaction_time", dateRanges.prevEndDate.toISOString())
        .is("deleted_at", null),
      supabase
        .from("saved_spots")
        .select("id, spot_name, radius_meters, address, visit_count, category")
        .eq("user_id", userId)
        .is("deleted_at", null)
        .order("visit_count", { ascending: false })
        .limit(5),
    ]);

    const profile = (profileRes.data as UserProfile | null) ?? null;
    const currentTxs = (currentTxRes.data as Transaction[] | null) ?? [];
    const prevTxs = (prevTxRes.data as Transaction[] | null) ?? [];
    const savedSpots = (spotsRes.data as SavedSpot[] | null) ?? [];

    const resolvedCurrency = (profile?.preferred_currency as CurrencyCode) || currency;
    const currentConfig = CURRENCY_BUDGET_CONFIG[resolvedCurrency] ?? CURRENCY_BUDGET_CONFIG.IDR;
    const dailyCap =
      profile?.daily_limit && Number(profile.daily_limit) > 0
        ? Number(profile.daily_limit)
        : currentConfig.defaultDailyCap;

    // 2. Compute Summary Metrics (Commute Spend, Trend %, Avg Daily Spend)
    const totalCommute = currentTxs
      .filter((tx) => tx.category === "TRANSPORTATION")
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

    const prevCommute = prevTxs
      .filter((tx) => tx.category === "TRANSPORTATION")
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

    let commuteTrendPercent = 0;
    if (prevCommute > 0) {
      commuteTrendPercent = Math.round(((totalCommute - prevCommute) / prevCommute) * 100);
    } else if (totalCommute > 0) {
      commuteTrendPercent = 100;
    }

    const totalSpend = currentTxs.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

    // Calculate elapsed days in the period for average daily spending
    let elapsedDays = 1;
    if (period === "DAY") {
      elapsedDays = 1;
    } else if (period === "WEEK") {
      const distanceToMonday = (now.getDay() + 6) % 7;
      elapsedDays = Math.min(7, Math.max(1, distanceToMonday + 1));
    } else if (period === "MONTH") {
      elapsedDays = Math.max(1, now.getDate());
    } else if (period === "YEAR") {
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      elapsedDays = Math.max(1, Math.ceil((now.getTime() - startOfYear.getTime()) / 86400000));
    }

    const avgDailySpend = totalSpend > 0 ? Math.round(totalSpend / elapsedDays) : 0;
    const isUnderCap = avgDailySpend <= dailyCap;

    const metrics: AnalyticsMetricsSummary = {
      totalCommute,
      commuteTrendPercent: Math.abs(commuteTrendPercent),
      isCommuteTrendUp: commuteTrendPercent >= 0,
      avgDailySpend,
      dailyCap,
      isUnderCap,
    };

    // 3. Compute 7-Day Commute Trajectory (Mon to Sun)
    const dayLabels = ["M", "T", "W", "T", "F", "S", "S"];
    const fullDayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const trajectoryDays: TrajectoryDayData[] = [];

    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(dateRanges.mondayOfWeek);
      dayDate.setDate(dateRanges.mondayOfWeek.getDate() + i);

      const dayStart = new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(), 0, 0, 0, 0);
      const dayEnd = new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(), 23, 59, 59, 999);

      const dayTransactions = currentTxs.filter((tx) => {
        const tTime = new Date(tx.transaction_time).getTime();
        return tTime >= dayStart.getTime() && tTime <= dayEnd.getTime();
      });

      const transitAmount = dayTransactions
        .filter((tx) => tx.category === "TRANSPORTATION")
        .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

      const otherAmount = dayTransactions
        .filter((tx) => tx.category !== "TRANSPORTATION")
        .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

      const totalAmount = transitAmount + otherAmount;
      const isCurrentDay =
        now.getDate() === dayDate.getDate() &&
        now.getMonth() === dayDate.getMonth() &&
        now.getFullYear() === dayDate.getFullYear();
      const isAlert = dailyCap > 0 && totalAmount > dailyCap;

      trajectoryDays.push({
        key: `day-${i}-${dayDate.toISOString().slice(0, 10)}`,
        label: dayLabels[i] ?? "D",
        fullDayName: fullDayNames[i] ?? "Day",
        transitAmount,
        otherAmount,
        totalAmount,
        isAlert,
        isCurrentDay,
      });
    }

    // 4. Compute Category Distribution from Real Transactions
    const categoryTotals: Record<string, number> = {};
    for (const tx of currentTxs) {
      const cat = tx.category || "OTHER";
      categoryTotals[cat] = (categoryTotals[cat] || 0) + Number(tx.amount || 0);
    }

    const categories: CategoryDistributionItem[] = Object.entries(categoryTotals)
      .filter(([_, amount]) => amount > 0)
      .map(([cat, amount]) => {
        const percentage = totalSpend > 0 ? Math.round((amount / totalSpend) * 100) : 0;
        const color = CATEGORY_CHART_COLORS[cat] || CATEGORY_LIST[cat as ExpenseCategoryType]?.color || "#71717a";

        return {
          id: `cat-${cat}`,
          category: cat as ExpenseCategoryType,
          label: getCategoryLabel(cat),
          amount,
          percentage,
          color,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    // 5. Compute Top Commute Hotspots from Real Transactions and Saved Spots
    const spotMap = new Map<
      string,
      { name: string; radius: number; address: string | null; tripCount: number; totalAmount: number }
    >();

    for (const tx of currentTxs) {
      if (tx.spot_id && tx.spot) {
        const spotId = tx.spot_id;
        const amount = Number(tx.amount || 0);
        const existing = spotMap.get(spotId);

        if (existing) {
          existing.tripCount += 1;
          existing.totalAmount += amount;
        } else {
          spotMap.set(spotId, {
            name: tx.spot.spot_name,
            radius: tx.spot.radius_meters || 75,
            address: tx.spot.address,
            tripCount: 1,
            totalAmount: amount,
          });
        }
      }
    }

    // Supplement with saved spots if fewer than 3 spots have transactions in this period
    for (const s of savedSpots) {
      if (!spotMap.has(s.id)) {
        spotMap.set(s.id, {
          name: s.spot_name,
          radius: s.radius_meters || 75,
          address: s.address,
          tripCount: s.visit_count || 0,
          totalAmount: 0,
        });
      }
    }

    const hotspotItems: CommuteHotspotItem[] = Array.from(spotMap.entries())
      .map(([id, info], idx) => ({
        id,
        rank: idx + 1,
        name: info.name,
        tripCount: info.tripCount,
        geofenceDetail: `${info.tripCount} trips • Geofence ${info.radius}m radius`,
        totalAmount: info.totalAmount,
      }))
      .sort((a, b) => {
        if (b.totalAmount !== a.totalAmount) {
          return b.totalAmount - a.totalAmount;
        }
        return b.tripCount - a.tripCount;
      })
      .slice(0, 3)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));

    return {
      success: true,
      message: "Real-time analytics trends data loaded successfully.",
      data: {
        period,
        currency: resolvedCurrency,
        metrics,
        trajectory: {
          capAmount: dailyCap,
          days: trajectoryDays,
        },
        distribution: {
          totalSpend,
          periodLabel: dateRanges.periodLabel,
          activeCategoriesCount: categories.length,
          categories,
        },
        hotspots: {
          timeframeLabel: `Past ${dateRanges.periodLabel}`,
          items: hotspotItems,
        },
      },
    };
  } catch (err) {
    return formatValidationErrors(err, "Failed to load real-time analytics data.");
  }
}
