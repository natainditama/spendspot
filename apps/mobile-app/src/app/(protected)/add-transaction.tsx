import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";

import { AddTransactionScreen } from "@spendspot/core-logic/components/add-transaction/add-transaction-screen";
import type { AddTransactionFormValues } from "@spendspot/core-logic/components/add-transaction/types";
import { DEFAULT_CURRENCY } from "@spendspot/core-logic/constants/budget-configs";
import i18n from "@spendspot/core-logic/i18n";
import type { CurrencyCode } from "@spendspot/core-logic/lib/utils/format-currency";
import { useAuthSession } from "@spendspot/core-logic/providers/auth-session-provider";
import { createTransaction } from "@spendspot/core-logic/services/transaction-service";
import { toast } from "@spendspot/ui-components/toast";

import { screenOptions } from "../_layout";

/**
 * Screen 06: Add / Record Expense Transaction Route.
 * Opened as an iOS/Android modal presentation when the user taps 'Add Expense' on Home Dashboard.
 */
export default function AddTransactionRoute() {
  const router = useRouter();
  const { session, profile } = useAuthSession();
  const [isSaving, setIsSaving] = useState(false);

  const currency = (profile?.preferred_currency as CurrencyCode) || DEFAULT_CURRENCY;
  const userId = session?.user?.id || profile?.user_id || "";

  const handleSave = async (values: AddTransactionFormValues) => {
    setIsSaving(true);
    try {
      if (userId) {
        const response = await createTransaction({
          userId,
          amount: values.amount,
          category: values.category,
          paymentMethod: values.paymentMethod,
          spotId: values.spotId,
          notes: values.notes,
          transactionTime: values.transactionTime,
        });

        if (!response.success) {
          toast.error("Failed to save transaction", {
            description: response.message,
          });
          return;
        }
      }

      toast.success("Transaction Saved", {
        description: `${values.category} • ${values.amount}`,
      });
      router.back();
    } catch (err: any) {
      toast.error("Error", {
        description: err?.message || "An unexpected error occurred",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <>
      <Stack.Screen
        options={{
          ...screenOptions,
          title: i18n.t("add-transaction:header.title", "New Expense"),
          headerShown: true,
          headerBackVisible: true,
        }}
      />
      <AddTransactionScreen currency={currency} isLoading={isSaving} onSave={handleSave} onCancel={handleCancel} />
    </>
  );
}
