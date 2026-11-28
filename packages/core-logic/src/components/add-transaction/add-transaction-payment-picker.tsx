import React from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, TouchableOpacity } from "react-native";

import { ChevronRight } from "@spendspot/ui-components/icons";
import { XStack, YStack } from "@spendspot/ui-components/stacks";
import { SizableText } from "@spendspot/ui-components/typography";

import { DEFAULT_PAYMENT_METHOD_LIST } from "../../constants/payment-methods";
import type { AddTransactionPaymentPickerProps } from "./types";

/**
 * Payment Method Segmented Pill Selector.
 * Allows rapid 1-tap switching between QRIS, Cash, Debit, Credit, E-Wallet, and Transfer.
 */
export const AddTransactionPaymentPicker = ({
  selectedPaymentMethod,
  onSelectPaymentMethod,
}: AddTransactionPaymentPickerProps) => {
  const { t } = useTranslation(["add-transaction", "common"]);

  return (
    <YStack width="100%" gap="$2">
      {/* Section Header */}
      <XStack width="100%" justifyContent="space-between" alignItems="center">
        <SizableText size="$2" fontWeight="700" color="$mutedForeground" letterSpacing={0.8} numberOfLines={1}>
          {t("paymentMethod.label").toUpperCase()}
        </SizableText>

        <XStack alignItems="center" gap="$1" opacity={0.6}>
          <SizableText size="$1" fontWeight="600" color="$mutedForeground" letterSpacing={0} numberOfLines={1}>
            {t("scrollHint", "Scroll")}
          </SizableText>
          <ChevronRight size={12} color="$mutedForeground" />
        </XStack>
      </XStack>

      {/* Segmented Pill Selector */}
      <ScrollView
        horizontal
        keyboardShouldPersistTaps="handled"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingVertical: 4, paddingRight: 20 }}
      >
        {DEFAULT_PAYMENT_METHOD_LIST.map((method) => {
          const isSelected = selectedPaymentMethod === method.id;
          const label = method.shortLabel;

          return (
            <TouchableOpacity
              activeOpacity={0.7}
              key={`pm-${method.id}`}
              onPress={() => onSelectPaymentMethod(method.id)}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: isSelected }}
            >
              <XStack
                gap="$2"
                height={36}
                alignItems="center"
                justifyContent="center"
                paddingHorizontal="$4"
                borderRadius="$full"
                borderWidth="$px"
                backgroundColor={isSelected ? "$foreground" : "$muted"}
                borderColor={isSelected ? "$foreground" : "$border"}
              >
                <SizableText
                  size="$2"
                  fontWeight={isSelected ? "700" : "500"}
                  color={isSelected ? "$background" : "$foreground"}
                  letterSpacing={0}
                  numberOfLines={1}
                >
                  {label}
                </SizableText>
              </XStack>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </YStack>
  );
};
