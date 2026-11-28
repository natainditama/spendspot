import React from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { XStack, YStack } from "@spendspot/ui-components/stacks";
import { Paragraph, SizableText } from "@spendspot/ui-components/typography";

import { formatCurrency } from "../../lib/utils/format-currency";
import type { AnalyticsTrajectoryCardProps } from "./types";

/**
 * Commute Trajectory stacked bar chart comparing daily transit spend vs other expenses
 * against the geofence threshold cap over the 7-day period.
 */
export const AnalyticsTrajectoryCard = ({ trajectory, currency = "IDR" }: AnalyticsTrajectoryCardProps) => {
  const { t } = useTranslation("analytics-trends");

  const CHART_HEIGHT = 140;
  const days = trajectory.days ?? [];

  // Determine vertical chart scale dynamically from max spend and cap
  const maxSpend = Math.max(...days.map((d) => d.totalAmount), trajectory.capAmount, 1000);
  const chartMax = Math.max(1, maxSpend * 1.2);

  // Position of horizontal cap reference line from bottom (in pixels)
  const capLineBottom = Math.min(CHART_HEIGHT, (trajectory.capAmount / chartMax) * CHART_HEIGHT);

  // Formatted cap label (e.g. "100k cap" or "$50 cap")
  const formattedCapLine =
    trajectory.capAmount >= 1000
      ? `${Math.round(trajectory.capAmount / 1000)}k cap`
      : `${formatCurrency(trajectory.capAmount, currency)} cap`;

  return (
    <YStack
      gap="$3.5"
      width="100%"
      padding="$4"
      borderRadius="$5"
      borderWidth="$px"
      borderColor="$border"
      backgroundColor="$card"
    >
      {/* Header and Legend */}
      <XStack justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap="$2">
        <YStack gap="$0.5">
          <SizableText size="$4" fontWeight="700" color="$foreground" letterSpacing={0} numberOfLines={1}>
            {t("trajectory.title", "Daily Commute Trajectory")}
          </SizableText>
          <Paragraph size="$1" fontWeight="300" color="$mutedForeground" letterSpacing={0} numberOfLines={1}>
            {t("trajectory.capLine", {
              amount: formatCurrency(trajectory.capAmount, currency),
              defaultValue: `Daily spend vs ${formatCurrency(trajectory.capAmount, currency)} cap`,
            })}
          </Paragraph>
        </YStack>

        {/* Legend: Transit & Other */}
        <XStack gap="$3" alignItems="center">
          <XStack alignItems="center" gap="$1.5">
            <YStack width={10} height={10} borderRadius={2} backgroundColor="$foreground" />
            <SizableText size="$1" fontWeight="600" color="$foreground" numberOfLines={1}>
              {t("trajectory.legendTransit", "Transit")}
            </SizableText>
          </XStack>
          <XStack alignItems="center" gap="$1.5">
            <YStack width={10} height={10} borderRadius={2} backgroundColor="$border" />
            <SizableText size="$1" fontWeight="600" color="$mutedForeground" numberOfLines={1}>
              {t("trajectory.legendOther", "Other")}
            </SizableText>
          </XStack>
        </XStack>
      </XStack>

      {/* Bar Chart Area */}
      <YStack width="100%" height={CHART_HEIGHT + 40} position="relative" justifyContent="flex-end">
        {/* Horizontal Dashed Cap Reference Line */}
        <View
          style={{
            left: 0,
            right: 0,
            zIndex: 1,
            position: "absolute",
            borderBottomWidth: 1,
            borderColor: "#a1a1aa",
            borderStyle: "dashed",
            bottom: capLineBottom + 28,
          }}
        />

        {/* Cap Line Annotation Label */}
        <View
          style={{
            right: 0,
            zIndex: 2,
            position: "absolute",
            bottom: capLineBottom + 32,
          }}
        >
          <SizableText size="$1" fontWeight="600" color="$mutedForeground" numberOfLines={1}>
            {formattedCapLine}
          </SizableText>
        </View>

        {/* 7 Columns for Days */}
        <XStack width="100%" height={CHART_HEIGHT + 28} justifyContent="space-between" alignItems="flex-end">
          {days.map((day) => {
            const transitHeight = Math.max(0, (day.transitAmount / chartMax) * CHART_HEIGHT);
            const otherHeight = Math.max(0, (day.otherAmount / chartMax) * CHART_HEIGHT);
            const hasAmount = transitHeight + otherHeight > 0;

            return (
              <YStack key={day.key} alignItems="center" justifyContent="flex-end" flex={1} height="100%" gap="$1.5">
                {/* Alert Dot above bar when threshold exceeded (e.g. Friday) */}
                <YStack height={8} alignItems="center" justifyContent="center">
                  {day.isAlert && (
                    <YStack
                      width={6}
                      height={6}
                      borderRadius="$full"
                      backgroundColor="$destructive"
                      accessibilityLabel={t("trajectory.thresholdBreached", "Threshold alert")}
                    />
                  )}
                </YStack>

                {/* Stacked Vertical Bar */}
                <YStack
                  width={22}
                  borderRadius={4}
                  overflow="hidden"
                  alignItems="center"
                  justifyContent="flex-end"
                  height={hasAmount ? otherHeight + transitHeight : 4}
                  backgroundColor={hasAmount ? "transparent" : "$secondary"}
                >
                  {/* Top Segment: Other Spending */}
                  {otherHeight > 0 && (
                    <View
                      style={{
                        width: 22,
                        height: otherHeight,
                        backgroundColor: "#d4d4d8",
                        borderTopLeftRadius: 4,
                        borderTopRightRadius: 4,
                      }}
                    />
                  )}

                  {/* Bottom Segment: Commute Transit Spending */}
                  {transitHeight > 0 && (
                    <View
                      style={{
                        width: 22,
                        height: transitHeight,
                        backgroundColor: "#18181b",
                        borderBottomLeftRadius: 2,
                        borderBottomRightRadius: 2,
                        borderTopLeftRadius: otherHeight === 0 ? 4 : 0,
                        borderTopRightRadius: otherHeight === 0 ? 4 : 0,
                      }}
                    />
                  )}
                </YStack>

                {/* Day Label (M, T, W, T, F, S, S) */}
                <YStack
                  width={22}
                  height={22}
                  alignItems="center"
                  borderRadius="$full"
                  justifyContent="center"
                  backgroundColor={day.isCurrentDay ? "$secondary" : "transparent"}
                >
                  <SizableText
                    size="$1"
                    fontWeight={day.isCurrentDay ? "800" : "600"}
                    color={day.isCurrentDay ? "$foreground" : "$mutedForeground"}
                    textAlign="center"
                    numberOfLines={1}
                  >
                    {day.label}
                  </SizableText>
                </YStack>
              </YStack>
            );
          })}
        </XStack>
      </YStack>
    </YStack>
  );
};
