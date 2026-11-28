import type { CurrencyCode } from "../../lib/utils/format-currency";
import type { ExpenseCategoryType } from "../../types/database";

/**
 * Supported timeframe periods for spending analytics aggregation.
 */
export type AnalyticsPeriod = "DAY" | "WEEK" | "MONTH" | "YEAR";

/**
 * High-level summary metrics comparing commute against general spending.
 */
export interface AnalyticsMetricsSummary {
  totalCommute: number;
  commuteTrendPercent: number; // e.g. 12
  isCommuteTrendUp: boolean;
  avgDailySpend: number;
  dailyCap: number;
  isUnderCap: boolean;
}

/**
 * Daily data point for the Commute Trajectory stacked bar chart.
 */
export interface TrajectoryDayData {
  key: string;
  label: string; // M, T, W, T, F, S, S
  fullDayName: string;
  transitAmount: number;
  otherAmount: number;
  totalAmount: number;
  isAlert?: boolean; // Threshold breached (e.g. daily cap exceeded)
  isCurrentDay?: boolean;
}

/**
 * Category breakdown item for the Donut Chart and distribution list.
 */
export interface CategoryDistributionItem {
  id: string;
  category: ExpenseCategoryType | "OTHER";
  label: string;
  amount: number;
  percentage: number; // e.g. 45
  color: string;
}

/**
 * Top transit and lifestyle hotspot visited by user during the period.
 */
export interface CommuteHotspotItem {
  id: string;
  rank: number;
  name: string;
  tripCount: number;
  geofenceDetail: string; // e.g. "14 trips • Geofence 75m radius"
  totalAmount: number;
}

/**
 * Complete analytics payload for Screen 07 loaded directly from Supabase tables.
 */
export interface AnalyticsTrendsData {
  period: AnalyticsPeriod;
  currency: CurrencyCode;
  metrics: AnalyticsMetricsSummary;
  trajectory: {
    capAmount: number;
    days: TrajectoryDayData[];
  };
  distribution: {
    totalSpend: number;
    periodLabel: string; // e.g. "7 days", "Today", "30 days"
    activeCategoriesCount: number;
    categories: CategoryDistributionItem[];
  };
  hotspots: {
    timeframeLabel: string; // e.g. "Past 7 days"
    items: CommuteHotspotItem[];
  };
}

/**
 * Props for the root AnalyticsTrendsScreen.
 */
export interface AnalyticsTrendsScreenProps {
  data?: AnalyticsTrendsData;
  currency?: CurrencyCode;
  period?: AnalyticsPeriod;
  onPeriodChange?: (period: AnalyticsPeriod) => void;
  onExportReport?: () => void;
  isLoading?: boolean;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  testID?: string;
}

/**
 * Sub-component props.
 */
export interface AnalyticsPeriodSelectorProps {
  selectedPeriod: AnalyticsPeriod;
  onSelectPeriod: (period: AnalyticsPeriod) => void;
}

export interface AnalyticsSummaryCardsProps {
  metrics: AnalyticsMetricsSummary;
  currency: CurrencyCode;
}

export interface AnalyticsTrajectoryCardProps {
  trajectory: {
    capAmount: number;
    days: TrajectoryDayData[];
  };
  currency: CurrencyCode;
}

export interface AnalyticsCategoryDistributionProps {
  distribution: {
    totalSpend: number;
    periodLabel: string;
    activeCategoriesCount: number;
    categories: CategoryDistributionItem[];
  };
  currency: CurrencyCode;
}

export interface AnalyticsHotspotsCardProps {
  hotspots: {
    timeframeLabel: string;
    items: CommuteHotspotItem[];
  };
  currency: CurrencyCode;
}
