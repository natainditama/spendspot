import type { PaymentMethodType } from "../types/database";

/**
 * Visual metadata and display attributes for a supported payment method.
 */
export interface PaymentMethodMetadata {
  id: PaymentMethodType;
  translationKey: string;
  shortLabel: string;
  icon: string;
}

/**
 * Predefined list of payment methods with visual attributes and localization keys.
 * Conforms to two-word naming convention: payment-methods.ts.
 */
export const PAYMENT_METHODS: Record<PaymentMethodType, PaymentMethodMetadata> = {
  QRIS: {
    id: "QRIS",
    translationKey: "paymentMethod.qris",
    shortLabel: "QRIS",
    icon: "qr-code",
  },
  CASH: {
    id: "CASH",
    translationKey: "paymentMethod.cash",
    shortLabel: "Cash",
    icon: "banknote",
  },
  DEBIT_CARD: {
    id: "DEBIT_CARD",
    translationKey: "paymentMethod.debitCard",
    shortLabel: "Debit",
    icon: "credit-card",
  },
  CREDIT_CARD: {
    id: "CREDIT_CARD",
    translationKey: "paymentMethod.creditCard",
    shortLabel: "Credit",
    icon: "credit-card",
  },
  E_WALLET: {
    id: "E_WALLET",
    translationKey: "paymentMethod.eWallet",
    shortLabel: "E-Wallet",
    icon: "wallet",
  },
  BANK_TRANSFER: {
    id: "BANK_TRANSFER",
    translationKey: "paymentMethod.bankTransfer",
    shortLabel: "Transfer",
    icon: "building-2",
  },
  OTHER: {
    id: "OTHER",
    translationKey: "paymentMethod.other",
    shortLabel: "Other",
    icon: "more-horizontal",
  },
};

/**
 * Ordered list of primary payment methods for rapid 1-tap selection on mobile.
 */
export const DEFAULT_PAYMENT_METHOD_LIST: PaymentMethodMetadata[] = [
  PAYMENT_METHODS.QRIS,
  PAYMENT_METHODS.CASH,
  PAYMENT_METHODS.DEBIT_CARD,
  PAYMENT_METHODS.CREDIT_CARD,
  PAYMENT_METHODS.E_WALLET,
  PAYMENT_METHODS.BANK_TRANSFER,
];
