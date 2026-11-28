import type { CurrencyCode } from "../../lib/utils/format-currency";
import type { ExpenseCategoryType, PaymentMethodType } from "../../types/database";

export interface DashboardExpenseItem {
  id: string;
  title: string;
  amount: number;
  category?: ExpenseCategoryType;
  iconType: "coffee" | "train" | "fuel" | "shopping" | "entertainment" | "utilities" | "custom";
  timeText: string;
  paymentMethod: string;
  paymentProvider?: string | null;
  spotName?: string | null;
}

export interface DashboardGeofenceStatus {
  spotId?: string;
  spotName: string;
  isSaved: boolean;
  radiusMeters?: number;
  radiusText: string;
  paymentMethod: PaymentMethodType | string;
  platformText: string;
  loggedAmount: number;
  isLogged: boolean;
  distanceMeters?: number;
}

export interface HomeDashboardSummary {
  userName: string;
  avatarUrl: string | null;
  currency: CurrencyCode;
  spentToday: number;
  dailyCap: number;
  remainingDailyAllowance: number;
  remainingAiQueries: number;
  activeGeofence: DashboardGeofenceStatus | null;
  recentExpenses: DashboardExpenseItem[];
}

export interface HomeDashboardScreenProps {
  /** User name displayed in header greeting */
  userName?: string;
  /** User avatar photo URL from profile / OAuth */
  avatarUrl?: string | null;
  /** Currency code for monetary formatting */
  currency?: CurrencyCode;
  /** Amount spent today */
  spentToday?: number;
  /** Total daily spending cap */
  dailyCap?: number;
  /** Remaining queries for the daily AI copilot quota */
  remainingAiQueries?: number;
  /** Active detected geofence spot status */
  activeGeofence?: DashboardGeofenceStatus | null;
  /** Recent transactions listed in Today's Expenses */
  recentExpenses?: DashboardExpenseItem[];
  /** Loading state flag while initial dashboard data fetches */
  isLoading?: boolean;
  /** Pull-to-refresh active state */
  isRefreshing?: boolean;
  /** Callback fired when user triggers pull-to-refresh */
  onRefresh?: () => void;
  /** Whether the user has dismissed the 80% commute cap warning */
  isWarningDismissed?: boolean;
  /** Callback fired when user taps the top notification bell */
  onNotificationPress?: () => void;
  /** Callback fired when user taps the top user avatar */
  onProfilePress?: () => void;
  /** Callback fired when user taps the geofence log ticket CTA */
  onLogTicketPress?: () => void;
  /** Callback fired when user taps "Add Exp" quick action */
  onAddExpensePress?: () => void;
  /** Callback fired when user taps "Scan" quick action */
  onScanReceiptPress?: () => void;
  /** Callback fired when user taps "Ask AI" quick action */
  onAskAIPress?: () => void;
  /** Callback fired when user taps "New Spot" quick action */
  onNewSpotPress?: () => void;
  /** Callback fired when user taps "See All" expenses */
  onSeeAllExpensesPress?: () => void;
  /** Callback fired when user dismisses the 80% threshold warning */
  onDismissWarning?: () => void;
  /** Optional active tab indicator */
  activeTab?: string;
  /** Optional tab change callback */
  onTabChange?: (tabKey: string) => void;
  /** Test identifier for automated testing */
  testID?: string;
}

export interface HomeHeaderRightProps {
  /** Optional custom handler when notification bell is pressed */
  onNotificationPress?: () => void;
  /** Optional custom handler when sign out is pressed */
  onSignOut?: () => Promise<void> | void;
  /** Optional override for user display name */
  userName?: string;
  /** Optional override for user email */
  userEmail?: string;
}
