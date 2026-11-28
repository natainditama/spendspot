import React from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, TouchableOpacity } from "react-native";

import {
  ChevronRight,
  CreditCard,
  Fuel,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  Home,
  MoreHorizontal,
  ShoppingBag,
  Utensils,
} from "@spendspot/ui-components/icons";
import { XStack, YStack } from "@spendspot/ui-components/stacks";
import { SizableText } from "@spendspot/ui-components/typography";

import { CATEGORY_LIST } from "../../constants/expense-categories";
import type { ExpenseCategoryType } from "../../types/database";
import type { AddTransactionCategoryPickerProps } from "./types";

/**
 * Maps category types to Lucide icon components.
 */
function renderCategoryIcon(category: ExpenseCategoryType, color: any, size = 16) {
  switch (category) {
    case "FOOD_AND_BEVERAGE":
      return <Utensils size={size} color={color} />;
    case "TRANSPORTATION":
      return <Fuel size={size} color={color} />;
    case "HOUSING_AND_UTILITIES":
      return <Home size={size} color={color} />;
    case "EDUCATION":
      return <GraduationCap size={size} color={color} />;
    case "HEALTHCARE":
      return <HeartPulse size={size} color={color} />;
    case "ENTERTAINMENT":
      return <Gamepad2 size={size} color={color} />;
    case "SHOPPING":
      return <ShoppingBag size={size} color={color} />;
    case "FINANCIAL":
      return <CreditCard size={size} color={color} />;
    case "OTHER":
    default:
      return <MoreHorizontal size={size} color={color} />;
  }
}

const CATEGORY_KEYS = Object.keys(CATEGORY_LIST) as ExpenseCategoryType[];

/**
 * 9 Standard Expense Categories Selector.
 * Horizontal thumb-friendly chip row with active dark pill highlighting,
 * icons, and auto-tagged indication.
 */
export const AddTransactionCategoryPicker = ({
  selectedCategory,
  onSelectCategory,
  isAutoTagged = false,
}: AddTransactionCategoryPickerProps) => {
  const { t } = useTranslation(["add-transaction", "common"]);

  return (
    <YStack width="100%" gap="$2">
      {/* Section Header */}
      <XStack width="100%" justifyContent="space-between" alignItems="center">
        <SizableText size="$2" fontWeight="700" color="$mutedForeground" letterSpacing={0.8} numberOfLines={1}>
          {t("category.label").toUpperCase()}
        </SizableText>

        <XStack alignItems="center" gap="$2">
          {isAutoTagged && (
            <XStack paddingHorizontal="$2" paddingVertical="$1" borderRadius="$full" backgroundColor="$muted">
              <SizableText size="$1" fontWeight="600" color="$mutedForeground" letterSpacing={0} numberOfLines={1}>
                {t("spot.autoTagged")}
              </SizableText>
            </XStack>
          )}

          <XStack alignItems="center" gap="$1" opacity={0.6}>
            <SizableText size="$1" fontWeight="600" color="$mutedForeground" letterSpacing={0} numberOfLines={1}>
              {t("scrollHint", "Scroll")}
            </SizableText>
            <ChevronRight size={12} color="$mutedForeground" />
          </XStack>
        </XStack>
      </XStack>

      {/* Horizontal Scrollable Chips */}
      <ScrollView
        horizontal
        keyboardShouldPersistTaps="handled"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingVertical: 4, paddingRight: 20 }}
      >
        {CATEGORY_KEYS.map((catKey) => {
          const isSelected = selectedCategory === catKey;
          const label = t(`category.${catKey}`, CATEGORY_LIST[catKey].translationKey);

          return (
            <TouchableOpacity
              activeOpacity={0.7}
              key={`cat-${catKey}`}
              onPress={() => onSelectCategory(catKey)}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: isSelected }}
            >
              <XStack
                gap="$2"
                height={36}
                alignItems="center"
                justifyContent="center"
                paddingHorizontal="$3"
                borderRadius="$full"
                borderWidth="$px"
                backgroundColor={isSelected ? "$foreground" : "$muted"}
                borderColor={isSelected ? "$foreground" : "$border"}
              >
                {renderCategoryIcon(catKey, isSelected ? "#ffffff" : "#71717a", 16)}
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
