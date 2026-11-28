import type { CurrencyCode } from "../../lib/utils/format-currency";
import type { ExpenseCategoryType, PaymentMethodType } from "../../types/database";

/**
 * Summary representation of a transit spot for tagging expenses.
 */
export interface TransitSpotSummary {
  id: string;
  name: string;
  category: ExpenseCategoryType;
  defaultPaymentMethod?: PaymentMethodType;
  radiusMeters?: number;
  address?: string | null;
  visitCount?: number;
}

/**
 * Transaction form values captured during manual entry.
 */
export interface AddTransactionFormValues {
  amount: number;
  category: ExpenseCategoryType;
  paymentMethod: PaymentMethodType;
  spotId: string | null;
  spotName: string | null;
  notes: string;
  transactionTime: string;
}

/**
 * Validation errors mapped per field.
 */
export type AddTransactionFormErrors = Partial<Record<keyof AddTransactionFormValues, string>>;

/**
 * Props for the root AddTransactionScreen orchestrator.
 */
export interface AddTransactionScreenProps {
  /** Optional initial amount prefilled (e.g. from ticket tap or quick log) */
  initialAmount?: number;
  /** Active currency code (IDR, USD, SGD, EUR) */
  currency?: CurrencyCode;
  /** Optional preselected expense category */
  initialCategory?: ExpenseCategoryType;
  /** Optional preselected payment method */
  initialPaymentMethod?: PaymentMethodType;
  /** Geofence auto-detected transit spot if user is currently inside a spot radius */
  detectedSpot?: TransitSpotSummary | null;
  /** List of user's saved transit spots for manual selection/linking */
  savedSpots?: TransitSpotSummary[];
  /** Callback triggered when user submits transaction */
  onSave?: (values: AddTransactionFormValues) => void | Promise<boolean | void>;
  /** Callback triggered when user cancels or taps back */
  onCancel?: () => void;
  /** Callback triggered when user requests to open receipt scanner */
  onScanReceipt?: () => void;
  /** Loading indicator during network submission */
  isLoading?: boolean;
  /** Optional automated testing identifier */
  testID?: string;
}

/**
 * Props for the Hero Amount Card.
 */
export interface AddTransactionAmountCardProps {
  amount: number;
  currency: CurrencyCode;
  onChangeAmount: (nextAmount: number) => void;
  error?: string;
}

/**
 * Props for the Spot Banner / Badge.
 */
export interface AddTransactionSpotBannerProps {
  spot: TransitSpotSummary | null;
  onOpenSpotDialog: () => void;
  onUnlinkSpot: () => void;
}

/**
 * Props for the Category Picker.
 */
export interface AddTransactionCategoryPickerProps {
  selectedCategory: ExpenseCategoryType;
  onSelectCategory: (category: ExpenseCategoryType) => void;
  isAutoTagged?: boolean;
}

/**
 * Props for the Payment Method Picker.
 */
export interface AddTransactionPaymentPickerProps {
  selectedPaymentMethod: PaymentMethodType;
  onSelectPaymentMethod: (method: PaymentMethodType) => void;
}

/**
 * Props for the Note / Description Card.
 */
export interface AddTransactionNoteCardProps {
  notes: string;
  onChangeNotes: (nextNotes: string) => void;
}

/**
 * Props for the Spot Selection Dialog (matching auth-forgot-dialog style).
 */
export interface AddTransactionSpotDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  savedSpots: TransitSpotSummary[];
  selectedSpotId: string | null;
  onSelectSpot: (spot: TransitSpotSummary | null) => void;
}
