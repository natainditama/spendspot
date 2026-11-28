import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView } from "react-native";
import { z } from "zod";

import { Button } from "@spendspot/ui-components/button";
import { YStack } from "@spendspot/ui-components/stacks";
import { SizableText } from "@spendspot/ui-components/typography";

import { DEFAULT_CURRENCY } from "../../constants/budget-configs";
import type { ExpenseCategoryType, PaymentMethodType } from "../../types/database";
import { AddTransactionAmountCard } from "./add-transaction-amount-card";
import { AddTransactionCategoryPicker } from "./add-transaction-category-picker";
import { AddTransactionNoteCard } from "./add-transaction-note-card";
import { AddTransactionPaymentPicker } from "./add-transaction-payment-picker";
import { AddTransactionSpotBanner } from "./add-transaction-spot-banner";
import { AddTransactionSpotDialog } from "./add-transaction-spot-dialog";
import type {
  AddTransactionFormErrors,
  AddTransactionFormValues,
  AddTransactionScreenProps,
  TransitSpotSummary,
} from "./types";

/**
 * Creates dynamic localized Zod validation schema for transaction submission.
 */
export const createTransactionSchema = (translate: (key: string, fallback?: string) => string) =>
  z.object({
    amount: z
      .number({ message: translate("validation.amountRequired") })
      .positive({ message: translate("validation.amountPositive") }),
    category: z.string().min(1, { message: translate("validation.categoryRequired") }),
    paymentMethod: z.string().min(1, { message: translate("validation.paymentMethodRequired") }),
  });

/**
 * Default fallback saved spots for simulation when none provided.
 */
const DEFAULT_SAVED_SPOTS: TransitSpotSummary[] = [
  {
    id: "spot-mrt",
    name: "MRT Bundaran HI",
    category: "TRANSPORTATION",
    defaultPaymentMethod: "QRIS",
    radiusMeters: 75,
  },
  {
    id: "spot-scbd",
    name: "SCBD Office Tower",
    category: "FOOD_AND_BEVERAGE",
    defaultPaymentMethod: "E_WALLET",
    radiusMeters: 150,
  },
  {
    id: "spot-tuku",
    name: "Kopi Tuku Cipete",
    category: "FOOD_AND_BEVERAGE",
    defaultPaymentMethod: "CASH",
    radiusMeters: 30,
  },
  {
    id: "spot-starbucks",
    name: "Starbucks Thamrin",
    category: "FOOD_AND_BEVERAGE",
    defaultPaymentMethod: "QRIS",
    radiusMeters: 30,
  },
];

/**
 * Production-ready Screen 06: Add Expense Transaction.
 * Replaces bulky static on-screen 12-key numpad with native keyboard and quick-add pills.
 * Condenses cluttered fields into an elegant, high-speed expense logging flow.
 */
export const AddTransactionScreen = ({
  initialAmount = 0,
  currency = DEFAULT_CURRENCY,
  initialCategory = "FOOD_AND_BEVERAGE",
  initialPaymentMethod = "QRIS",
  detectedSpot = null,
  savedSpots = DEFAULT_SAVED_SPOTS,
  onSave,
  onCancel: _onCancel,
  isLoading = false,
  testID = "add-transaction-screen",
}: AddTransactionScreenProps) => {
  const { t } = useTranslation(["add-transaction", "common"]);
  const translate = (key: string, fallback?: string) => String(fallback !== undefined ? t(key, fallback) : t(key));

  const [amount, setAmount] = useState<number>(initialAmount);
  const [category, setCategory] = useState<ExpenseCategoryType>(detectedSpot?.category ?? initialCategory);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>(
    detectedSpot?.defaultPaymentMethod ?? initialPaymentMethod
  );
  const [activeSpot, setActiveSpot] = useState<TransitSpotSummary | null>(detectedSpot ?? null);
  const [notes, setNotes] = useState<string>("");
  const [isSpotDialogOpen, setIsSpotDialogOpen] = useState<boolean>(false);
  const [errors, setErrors] = useState<AddTransactionFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSpotSelect = (spot: TransitSpotSummary | null) => {
    setActiveSpot(spot);
    if (spot) {
      if (spot.category) {
        setCategory(spot.category);
      }
      if (spot.defaultPaymentMethod) {
        setPaymentMethod(spot.defaultPaymentMethod);
      }
    }
  };

  const handleUnlinkSpot = () => {
    setActiveSpot(null);
  };

  const handleSubmit = async () => {
    const schema = createTransactionSchema(translate);
    const result = schema.safeParse({ amount, category, paymentMethod });

    if (!result.success) {
      const fieldErrors: AddTransactionFormErrors = {};
      result.error.issues.forEach((issue) => {
        const fieldName = issue.path[0] as keyof AddTransactionFormValues;
        if (fieldName) {
          fieldErrors[fieldName] = issue.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const formValues: AddTransactionFormValues = {
        amount,
        category,
        paymentMethod,
        spotId: activeSpot?.id ?? null,
        spotName: activeSpot?.name ?? null,
        notes: notes.trim(),
        transactionTime: new Date().toISOString(),
      };

      await onSave?.(formValues);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isBusy = isLoading || isSubmitting;
  const isSaveDisabled = amount <= 0 || isBusy;

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled={true}
      keyboardShouldPersistTaps="handled"
      testID={testID}
    >
      <YStack
        flex={1}
        gap="$6"
        paddingVertical="$6"
        paddingHorizontal="$6"
        backgroundColor="$background"
        justifyContent="center"
        alignItems="stretch"
        width="100%"
      >
        {/* Hero Amount Card */}
        <AddTransactionAmountCard
          amount={amount}
          currency={currency}
          onChangeAmount={(newVal) => {
            setAmount(newVal);
            if (errors.amount) {
              setErrors((prev) => ({ ...prev, amount: undefined }));
            }
          }}
          error={errors.amount}
        />

        {/* Transit Spot Location Tag Banner */}
        <AddTransactionSpotBanner
          spot={activeSpot}
          onOpenSpotDialog={() => setIsSpotDialogOpen(true)}
          onUnlinkSpot={handleUnlinkSpot}
        />

        {/* 9 Standard Expense Categories */}
        <AddTransactionCategoryPicker
          selectedCategory={category}
          onSelectCategory={setCategory}
          isAutoTagged={activeSpot !== null && activeSpot.category === category}
        />

        {/* Payment Method Selector */}
        <AddTransactionPaymentPicker selectedPaymentMethod={paymentMethod} onSelectPaymentMethod={setPaymentMethod} />

        {/* Concise Optional Note Input */}
        <AddTransactionNoteCard notes={notes} onChangeNotes={setNotes} />

        {/* Bottom Primary Save Button */}
        <YStack width="100%" marginTop="$2">
          <Button
            width="100%"
            height={52}
            buttonSize="lg"
            variant="primary"
            borderRadius="$full"
            onPress={handleSubmit}
            disabled={isSaveDisabled}
            backgroundColor={isSaveDisabled ? "$muted" : "$foreground"}
            accessibilityRole="button"
            accessibilityLabel={t("actions.saveTransaction")}
          >
            <SizableText
              size="$3"
              fontWeight="700"
              color={isSaveDisabled ? "$mutedForeground" : "$background"}
              letterSpacing={0}
              numberOfLines={1}
            >
              {isBusy ? t("actions.saving") : t("actions.saveTransaction")}
            </SizableText>
          </Button>
        </YStack>

        {/* Transit Spot Selection Dialog */}
        <AddTransactionSpotDialog
          open={isSpotDialogOpen}
          onOpenChange={setIsSpotDialogOpen}
          savedSpots={savedSpots}
          selectedSpotId={activeSpot?.id ?? null}
          onSelectSpot={handleSpotSelect}
        />
      </YStack>
    </ScrollView>
  );
};
