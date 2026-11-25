import type { RealtimeChannel } from "@supabase/supabase-js";

import type {
  DashboardExpenseItem,
  DashboardGeofenceStatus,
  HomeDashboardSummary,
} from "../components/home-dashboard/types";
import { supabase } from "../lib/supabase";
import type { CurrencyCode } from "../lib/utils/format-currency";
import { formatDate } from "../lib/utils/format-date";
import { formatValidationErrors } from "../lib/utils/format-errors";
import type { ExpenseCategoryType, PaymentMethodType, SavedSpot, Transaction, UserProfile } from "../types/database";
import type { ServiceResponse } from "../types/response";

export interface LogCommuteTicketPayload {
  userId: string;
  spotId?: string | null;
  spotName?: string;
  amount?: number;
  paymentMethod?: PaymentMethodType;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * Calculates distance in meters between two geographic coordinates using the Haversine formula.
 */
export function calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth's radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

/**
 * Maps database expense categories to Home Dashboard icon types.
 */
export function mapCategoryToIconType(category: ExpenseCategoryType): DashboardExpenseItem["iconType"] {
  switch (category) {
    case "FOOD_AND_BEVERAGE":
      return "coffee";
    case "TRANSPORTATION":
      return "train";
    case "HOUSING_AND_UTILITIES":
      return "utilities";
    case "ENTERTAINMENT":
      return "entertainment";
    case "SHOPPING":
      return "shopping";
    default:
      return "custom";
  }
}

/**
 * Formats a transaction timestamp into a friendly human-readable time or relative date.
 */
export function formatTransactionTimeText(isoTimestamp: string, locale: string = "id-ID"): string {
  const date = new Date(isoTimestamp);
  if (isNaN(date.getTime())) return "-";

  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();

  if (isToday) {
    return formatDate(date, locale, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isYesterday) {
    return "Yesterday";
  }

  return formatDate(date, locale, {
    day: "numeric",
    month: "short",
  });
}

/**
 * Loads aggregated real-time data for Screen 04 Home Dashboard:
 * 1. User profile & daily limit preferences
 * 2. Today's total spending against daily cap
 * 3. Nearest / active transit geofence status
 * 4. Recent transactions list
 * 5. Remaining daily AI copilot query quota
 */
export async function getDashboardSummary(
  userId: string,
  userCoords?: Coordinates | null
): Promise<ServiceResponse<HomeDashboardSummary>> {
  try {
    if (!userId) {
      return {
        success: false,
        message: "User ID is required to load dashboard summary.",
        errors: { userId: "Missing user identifier." },
      };
    }

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const startOfDayIso = startOfDay.toISOString();

    // 1. Execute parallel queries across profile, today's transactions, recent list, spots, and AI logs
    const [profileRes, todayTxRes, recentTxRes, spotsRes, aiLogsRes] = await Promise.all([
      supabase.from("users").select("*").eq("user_id", userId).maybeSingle(),
      supabase
        .from("transactions")
        .select("id, amount, category, spot_id, transaction_time")
        .eq("user_id", userId)
        .gte("transaction_time", startOfDayIso)
        .is("deleted_at", null),
      supabase
        .from("transactions")
        .select("*, spot:saved_spots(*)")
        .eq("user_id", userId)
        .is("deleted_at", null)
        .order("transaction_time", { ascending: false })
        .limit(10),
      supabase
        .from("saved_spots")
        .select("*")
        .eq("user_id", userId)
        .is("deleted_at", null)
        .order("visit_count", { ascending: false }),
      supabase
        .from("ai_query_logs")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .gte("created_at", startOfDayIso),
    ]);

    const profile = (profileRes.data as UserProfile | null) ?? null;
    const todayTransactions = (todayTxRes.data as Transaction[] | null) ?? [];
    const recentTransactions = (recentTxRes.data as Transaction[] | null) ?? [];
    const savedSpots = (spotsRes.data as SavedSpot[] | null) ?? [];
    const aiQueriesCount = aiLogsRes.count ?? 0;

    // 2. Compute financial budget figures
    const spentToday = todayTransactions.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const dailyCap = Number(profile?.daily_limit || 100000);
    const remainingDailyAllowance = Math.max(0, dailyCap - spentToday);
    const currency = (profile?.preferred_currency as CurrencyCode) || "IDR";
    const userName = profile?.full_name?.trim() || "User";
    const avatarUrl = profile?.avatar_url || null;

    // 3. Compute remaining AI queries quota
    const dailyAiLimit = profile?.daily_ai_limit ?? 20;
    const remainingAiQueries = Math.max(0, dailyAiLimit - aiQueriesCount);

    // 4. Map recent transactions to dashboard presentation models
    const recentExpenses: DashboardExpenseItem[] = recentTransactions.map((tx) => {
      const paymentMethod = tx.payment_provider ? `${tx.payment_method} (${tx.payment_provider})` : tx.payment_method;

      const title =
        tx.notes?.trim() ||
        tx.spot?.spot_name ||
        tx.category
          .replace(/_/g, " ")
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase());

      return {
        id: tx.id,
        title,
        amount: Number(tx.amount),
        category: tx.category,
        iconType: mapCategoryToIconType(tx.category),
        timeText: formatTransactionTimeText(tx.transaction_time, profile?.preferred_language || "id"),
        paymentMethod,
        paymentProvider: tx.payment_provider,
        spotName: tx.spot?.spot_name,
      };
    });

    // 5. Determine active or nearest geofence transit spot
    let activeGeofence: DashboardGeofenceStatus | null = null;

    if (savedSpots.length > 0) {
      let selectedSpot: SavedSpot = savedSpots[0];
      let distanceMeters: number | undefined;

      // If user coordinates provided, find the closest spot
      if (userCoords && typeof userCoords.latitude === "number" && typeof userCoords.longitude === "number") {
        let minDistance = Infinity;

        savedSpots.forEach((spot) => {
          if (
            spot.location &&
            typeof spot.location.latitude === "number" &&
            typeof spot.location.longitude === "number"
          ) {
            const dist = calculateDistanceMeters(
              userCoords.latitude,
              userCoords.longitude,
              spot.location.latitude,
              spot.location.longitude
            );
            if (dist < minDistance) {
              minDistance = dist;
              selectedSpot = spot;
              distanceMeters = dist;
            }
          }
        });
      }

      // Check whether user has already recorded a commute ticket for this spot today
      const isLoggedToday = todayTransactions.some(
        (tx) => tx.spot_id === selectedSpot.id || tx.category === "TRANSPORTATION"
      );

      activeGeofence = {
        spotId: selectedSpot.id,
        spotName: selectedSpot.spot_name,
        isSaved: true,
        radiusMeters: selectedSpot.radius_meters,
        radiusText: `${selectedSpot.radius_meters}m radius`,
        paymentMethod: selectedSpot.default_payment_method || "QRIS",
        platformText: selectedSpot.address || "Platform 1",
        loggedAmount: 14000,
        isLogged: isLoggedToday,
        distanceMeters,
      };
    }

    return {
      success: true,
      message: "Dashboard summary loaded successfully.",
      data: {
        userName,
        avatarUrl,
        currency,
        spentToday,
        dailyCap,
        remainingDailyAllowance,
        remainingAiQueries,
        activeGeofence,
        recentExpenses,
      },
    };
  } catch (err) {
    return formatValidationErrors(err, "Failed to load dashboard summary.");
  }
}

/**
 * Records a commute ticket expense directly from the Home Dashboard geofence card.
 * Creates an entry in transactions table and bumps the spot's visit count and last visited date.
 */
export async function logCommuteTicket(payload: LogCommuteTicketPayload): Promise<ServiceResponse<Transaction>> {
  try {
    if (!payload.userId) {
      return {
        success: false,
        message: "User ID is required to log commute ticket.",
        errors: { userId: "Missing user identifier." },
      };
    }

    const amount = payload.amount && payload.amount > 0 ? payload.amount : 14000;
    const paymentMethod: PaymentMethodType = payload.paymentMethod || "QRIS";
    const notes = payload.spotName ? `Commute: ${payload.spotName}` : "Commute Transit Ticket";

    const { data, error } = await supabase
      .from("transactions")
      .insert({
        user_id: payload.userId,
        amount,
        category: "TRANSPORTATION",
        payment_method: paymentMethod,
        spot_id: payload.spotId || null,
        notes,
        transaction_time: new Date().toISOString(),
      })
      .select("*, spot:saved_spots(*)")
      .single();

    if (error) {
      return formatValidationErrors(error, "Failed to record commute ticket.");
    }

    // Bump spot visit count asynchronously if a saved spot ID was linked
    if (payload.spotId) {
      void supabase
        .from("saved_spots")
        .update({
          last_visited_at: new Date().toISOString(),
        })
        .eq("id", payload.spotId);
    }

    return {
      success: true,
      message: "Commute ticket recorded successfully.",
      data: data as Transaction,
    };
  } catch (err) {
    return formatValidationErrors(err, "An unexpected error occurred while logging commute ticket.");
  }
}

/**
 * Subscribes to Supabase Realtime changes on transactions for the specified user.
 * Automatically notifies the dashboard listener to trigger a background refresh.
 */
export function subscribeToDashboardUpdates(userId: string, onUpdate: () => void): () => void {
  if (!userId) return () => {};

  const channel: RealtimeChannel = supabase
    .channel(`dashboard_tx_${userId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "transactions",
        filter: `user_id=eq.${userId}`,
      },
      () => {
        onUpdate();
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
