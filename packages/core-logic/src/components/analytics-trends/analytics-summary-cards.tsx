import React from "react";
import { useTranslation } from "react-i18next";

import { CreditCard, Train, TrendingUp } from "@spendspot/ui-components/icons";
import { XStack, YStack } from "@spendspot/ui-components/stacks";
import { Paragraph, SizableText } from "@spendspot/ui-components/typography";

import { formatCurrency } from "../../lib/utils/format-currency";
import type { AnalyticsSummaryCardsProps } from "./types";

/**
 * 2-column metrics summary cards comparing commute transit total against average daily spend.
 * Matches Screen 07 layout with trend indicators and status badges.
 */
export const AnalyticsSummaryCards = ({ metrics, currency = "IDR" }: AnalyticsSummaryCardsProps) => {
  const { t } = useTranslation("analytics-trends");

  const formattedCommute = formatCurrency(metrics.totalCommute, currency);
  const formattedAvgDaily = formatCurrency(metrics.avgDailySpend, currency);

  return (
    <XStack width="100%" gap="$4">
      {/* Card 1: Total Commute */}
      <YStack
        gap="$2"
        flex={1}
        padding="$4"
        borderRadius="$4"
        borderWidth="$px"
        borderColor="$border"
        backgroundColor="$card"
        justifyContent="space-between"
      >
        <XStack justifyContent="space-between" alignItems="center">
          <Paragraph size="$1" fontWeight="700" color="$mutedForeground" letterSpacing={0.5} numberOfLines={1}>
            {t("metrics.totalCommute", "TOTAL COMMUTE")}
          </Paragraph>
          <Train size={16} color="$mutedForeground" />
        </XStack>

        <SizableText size="$6" fontWeight="800" color="$foreground" letterSpacing={-0.5} numberOfLines={1}>
          {formattedCommute}
        </SizableText>

        <XStack
          gap="$1"
          alignItems="center"
          alignSelf="flex-start"
          borderRadius="$full"
          paddingVertical="$1"
          paddingHorizontal="$2"
          backgroundColor="#ecfdf5"
        >
          <TrendingUp size={12} color="#059669" />
          <SizableText size="$1" fontWeight="700" color="#059669" letterSpacing={0} numberOfLines={1}>
            {t("metrics.commuteTrendUp", {
              percent: metrics.commuteTrendPercent,
              defaultValue: `+${metrics.commuteTrendPercent}% wk`,
            })}
          </SizableText>
        </XStack>
      </YStack>

      {/* Card 2: Average Daily Spend */}
      <YStack
        gap="$2"
        flex={1}
        padding="$4"
        borderRadius="$4"
        borderWidth="$px"
        borderColor="$border"
        backgroundColor="$card"
        justifyContent="space-between"
      >
        <XStack justifyContent="space-between" alignItems="center">
          <Paragraph size="$1" fontWeight="700" color="$mutedForeground" letterSpacing={0.5} numberOfLines={1}>
            {t("metrics.avgDailySpend", "AVG DAILY SPEND")}
          </Paragraph>
          <CreditCard size={16} color="$mutedForeground" />
        </XStack>

        <SizableText size="$6" fontWeight="800" color="$foreground" letterSpacing={-0.5} numberOfLines={1}>
          {formattedAvgDaily}
        </SizableText>

        <XStack
          gap="$1"
          alignItems="center"
          alignSelf="flex-start"
          borderRadius="$full"
          paddingVertical="$1"
          paddingHorizontal="$2"
          backgroundColor="$secondary"
        >
          <YStack
            width={6}
            height={6}
            borderRadius="$full"
            backgroundColor={metrics.isUnderCap ? "#10b981" : "#ef4444"}
          />
          <SizableText size="$1" fontWeight="600" color="$mutedForeground" letterSpacing={-0.5} numberOfLines={1}>
            {metrics.isUnderCap ? t("metrics.underCap", "Under cap") : t("metrics.overCap", "Over cap")}
          </SizableText>
        </XStack>
      </YStack>
    </XStack>
  );
};
