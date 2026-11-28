import React from "react";
import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";

import { XStack } from "@spendspot/ui-components/stacks";
import { SizableText } from "@spendspot/ui-components/typography";

import type { AnalyticsPeriod, AnalyticsPeriodSelectorProps } from "./types";

interface PeriodOption {
  key: AnalyticsPeriod;
  i18nKey: string;
  defaultLabel: string;
}

const PERIOD_OPTIONS: PeriodOption[] = [
  { key: "DAY", i18nKey: "period.day", defaultLabel: "Day" },
  { key: "WEEK", i18nKey: "period.week", defaultLabel: "Week" },
  { key: "MONTH", i18nKey: "period.month", defaultLabel: "Month" },
  { key: "YEAR", i18nKey: "period.year", defaultLabel: "Year" },
];

/**
 * Apple-native segmented control pill switcher for timeframes: Day, Week, Month, Year.
 */
export const AnalyticsPeriodSelector = ({ selectedPeriod = "WEEK", onSelectPeriod }: AnalyticsPeriodSelectorProps) => {
  const { t } = useTranslation("analytics-trends");

  return (
    <XStack
      gap="$1"
      width="100%"
      padding="$1"
      borderWidth="$px"
      borderRadius="$full"
      borderColor="$border"
      backgroundColor="$secondary"
      accessibilityRole="tablist"
    >
      {PERIOD_OPTIONS.map((option) => {
        const isSelected = selectedPeriod === option.key;

        return (
          <Pressable
            key={option.key}
            style={{ flex: 1 }}
            accessibilityRole="tab"
            onPress={() => onSelectPeriod(option.key)}
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={t(option.i18nKey, option.defaultLabel)}
          >
            <XStack
              flex={1}
              alignItems="center"
              justifyContent="center"
              paddingVertical="$2"
              borderRadius="$full"
              borderWidth={isSelected ? "$px" : 0}
              borderColor={isSelected ? "$border" : "transparent"}
              backgroundColor={isSelected ? "$card" : "transparent"}
            >
              <SizableText
                size="$2"
                fontWeight={isSelected ? "700" : "500"}
                color={isSelected ? "$foreground" : "$mutedForeground"}
                textAlign="center"
                letterSpacing={0}
                numberOfLines={1}
              >
                {t(option.i18nKey, option.defaultLabel)}
              </SizableText>
            </XStack>
          </Pressable>
        );
      })}
    </XStack>
  );
};
