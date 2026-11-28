import React from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { XStack, YStack, ZStack } from "@spendspot/ui-components/stacks";
import { Paragraph, SizableText } from "@spendspot/ui-components/typography";

import { formatCurrency } from "../../lib/utils/format-currency";
import type { AnalyticsCategoryDistributionProps } from "./types";

/**
 * Category breakdown section featuring a clean donut ring visualization
 * and ranked percentage/amount rows matching Screen 07 specifications.
 */
export const AnalyticsCategoryDistribution = ({
  distribution,
  currency = "IDR",
}: AnalyticsCategoryDistributionProps) => {
  const { t } = useTranslation("analytics-trends");

  const DONUT_SIZE = 140;
  const STROKE_WIDTH = 12;
  const RADIUS = DONUT_SIZE / 2;

  // Short formatted total spend (e.g. "Rp 545k" or "Rp 0")
  const formattedTotalShort =
    distribution.totalSpend >= 1000000
      ? `${formatCurrency(distribution.totalSpend / 1000000, currency)}M`
      : distribution.totalSpend >= 1000
        ? `Rp ${Math.round(distribution.totalSpend / 1000)}k`
        : formatCurrency(distribution.totalSpend, currency);

  const hasSpend = distribution.totalSpend > 0;
  const hasCategories = distribution.categories.length > 0;

  return (
    <YStack
      gap="$4"
      padding="$4"
      width="100%"
      borderRadius="$5"
      borderWidth="$px"
      borderColor="$border"
      backgroundColor="$card"
    >
      {/* Header */}
      <XStack justifyContent="space-between" alignItems="center">
        <SizableText size="$4" fontWeight="700" color="$foreground" letterSpacing={0} numberOfLines={1}>
          {t("distribution.title", "Category Distribution")}
        </SizableText>
        <XStack paddingHorizontal="$2" paddingVertical="$0.5" borderRadius="$full" backgroundColor="$secondary">
          <SizableText size="$1" fontWeight="600" color="$mutedForeground" letterSpacing={0} numberOfLines={1}>
            {t("distribution.activeCategories", {
              count: distribution.activeCategoriesCount,
              defaultValue: `${distribution.activeCategoriesCount} categories`,
            })}
          </SizableText>
        </XStack>
      </XStack>

      {/* Donut Chart with Center Spending Summary */}
      <YStack width="100%" alignItems="center" justifyContent="center" paddingVertical="$2">
        <ZStack width={DONUT_SIZE} height={DONUT_SIZE} alignItems="center" justifyContent="center">
          {/* Base Ring Track */}
          <View
            style={{
              position: "absolute",
              width: DONUT_SIZE,
              height: DONUT_SIZE,
              borderRadius: RADIUS,
              borderWidth: STROKE_WIDTH,
              borderColor: "#e4e4e7",
            }}
          />

          {/* Sliced Decorative Arcs (only rendered when there is real spending) */}
          {hasSpend && (
            <>
              <View
                style={{
                  position: "absolute",
                  width: DONUT_SIZE,
                  height: DONUT_SIZE,
                  borderRadius: RADIUS,
                  borderWidth: STROKE_WIDTH,
                  borderColor: "transparent",
                  borderTopColor: "#09090b",
                  borderRightColor: "#09090b",
                  transform: [{ rotate: "15deg" }],
                }}
              />
              <View
                style={{
                  position: "absolute",
                  width: DONUT_SIZE,
                  height: DONUT_SIZE,
                  borderRadius: RADIUS,
                  borderWidth: STROKE_WIDTH,
                  borderColor: "transparent",
                  borderBottomColor: "#3f3f46",
                  borderLeftColor: "#71717a",
                  transform: [{ rotate: "75deg" }],
                }}
              />
            </>
          )}

          {/* Center Cutout Text */}
          <YStack alignItems="center" justifyContent="center" gap={1}>
            <Paragraph size="$1" fontWeight="700" color="$mutedForeground" letterSpacing={0.8} numberOfLines={1}>
              {t("distribution.totalSpend", "TOTAL SPEND")}
            </Paragraph>
            <SizableText size="$5" fontWeight="800" color="$foreground" letterSpacing={-0.5} numberOfLines={1}>
              {formattedTotalShort}
            </SizableText>
            <Paragraph size="$1" fontWeight="600" color="$mutedForeground" letterSpacing={0} numberOfLines={1}>
              {distribution.periodLabel || "7 days"}
            </Paragraph>
          </YStack>
        </ZStack>
      </YStack>

      {/* Category Breakdown Rows or Empty State */}
      {hasCategories ? (
        <YStack gap="$2.5" width="100%">
          {distribution.categories.map((item) => {
            const formattedAmount = formatCurrency(item.amount, currency);

            return (
              <YStack key={item.id} gap="$1" width="100%">
                <XStack justifyContent="space-between" alignItems="center">
                  {/* Dot & Category Name */}
                  <XStack alignItems="center" gap="$2">
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: item.color,
                      }}
                    />
                    <SizableText size="$2" fontWeight="600" color="$foreground" letterSpacing={0} numberOfLines={1}>
                      {item.label}
                    </SizableText>
                  </XStack>

                  {/* Percentage & Amount */}
                  <XStack alignItems="center" gap="$2">
                    <SizableText
                      size="$1"
                      fontWeight="600"
                      color="$mutedForeground"
                      letterSpacing={0}
                      numberOfLines={1}
                    >
                      {item.percentage}%
                    </SizableText>
                    <SizableText size="$2" fontWeight="700" color="$foreground" letterSpacing={0} numberOfLines={1}>
                      {formattedAmount}
                    </SizableText>
                  </XStack>
                </XStack>

                {/* Visual Proportion Bar */}
                <View
                  style={{
                    height: 4,
                    width: "100%",
                    borderRadius: 2,
                    overflow: "hidden",
                    backgroundColor: "#f4f4f5",
                  }}
                >
                  <View
                    style={{
                      height: "100%",
                      borderRadius: 2,
                      backgroundColor: item.color,
                      width: `${Math.min(100, item.percentage)}%`,
                    }}
                  />
                </View>
              </YStack>
            );
          })}
        </YStack>
      ) : (
        <YStack paddingVertical="$3" alignItems="center" justifyContent="center">
          <Paragraph size="$2" color="$mutedForeground" textAlign="center" letterSpacing={0} numberOfLines={1}>
            {t("distribution.empty", "No expenses recorded for this period.")}
          </Paragraph>
        </YStack>
      )}
    </YStack>
  );
};
