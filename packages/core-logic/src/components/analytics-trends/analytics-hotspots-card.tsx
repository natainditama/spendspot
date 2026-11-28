import React from "react";
import { useTranslation } from "react-i18next";

import { XStack, YStack } from "@spendspot/ui-components/stacks";
import { Paragraph, SizableText } from "@spendspot/ui-components/typography";

import { formatCurrency } from "../../lib/utils/format-currency";
import type { AnalyticsHotspotsCardProps } from "./types";

/**
 * Top Commute Hotspots ranked list card matching Screen 07.
 * Shows top 3 visited geofence locations with trip counts and total spend.
 */
export const AnalyticsHotspotsCard = ({ hotspots, currency = "IDR" }: AnalyticsHotspotsCardProps) => {
  const { t } = useTranslation("analytics-trends");
  const items = hotspots.items ?? [];
  const hasHotspots = items.length > 0;

  return (
    <YStack
      gap="$3"
      padding="$4"
      width="100%"
      borderRadius="$5"
      borderWidth="$px"
      borderColor="$border"
      backgroundColor="$card"
    >
      {/* Header with Title and Timeframe Badge */}
      <XStack justifyContent="space-between" alignItems="center">
        <SizableText size="$4" fontWeight="700" color="$foreground" letterSpacing={0} numberOfLines={1}>
          {t("hotspots.title", "Top Commute Hotspots")}
        </SizableText>
        <SizableText size="$1" fontWeight="600" color="$mutedForeground" letterSpacing={0} numberOfLines={1}>
          {hotspots.timeframeLabel || t("hotspots.pastDays", { count: 7, defaultValue: "Past 7 days" })}
        </SizableText>
      </XStack>

      {/* Ranked Hotspots List or Empty State */}
      {hasHotspots ? (
        <YStack gap="$2.5" width="100%">
          {items.map((item, index) => {
            const isFirst = item.rank === 1;
            const formattedAmount = formatCurrency(item.totalAmount, currency);

            return (
              <XStack
                key={item.id}
                alignItems="center"
                paddingVertical="$2"
                borderColor="$border"
                justifyContent="space-between"
                borderBottomWidth={index < items.length - 1 ? "$px" : 0}
              >
                {/* Rank Badge + Spot Name & Geofence Details */}
                <XStack alignItems="center" gap="$3" flex={1} paddingRight="$2">
                  <YStack
                    width={24}
                    height={24}
                    alignItems="center"
                    borderRadius="$full"
                    justifyContent="center"
                    backgroundColor={isFirst ? "$foreground" : "$secondary"}
                  >
                    <SizableText
                      size="$1"
                      fontWeight="700"
                      color={isFirst ? "$background" : "$foreground"}
                      letterSpacing={0}
                      numberOfLines={1}
                    >
                      {item.rank}
                    </SizableText>
                  </YStack>

                  <YStack flex={1} gap="$0.5">
                    <SizableText size="$2" fontWeight="700" color="$foreground" letterSpacing={0} numberOfLines={1}>
                      {item.name}
                    </SizableText>
                    <Paragraph size="$1" fontWeight="400" color="$mutedForeground" letterSpacing={0} numberOfLines={1}>
                      {item.geofenceDetail}
                    </Paragraph>
                  </YStack>
                </XStack>

                {/* Total Spend */}
                <SizableText size="$2" fontWeight="800" color="$foreground" letterSpacing={0} numberOfLines={1}>
                  {formattedAmount}
                </SizableText>
              </XStack>
            );
          })}
        </YStack>
      ) : (
        <YStack paddingVertical="$3" alignItems="center" justifyContent="center">
          <Paragraph
            size="$2"
            fontWeight="500"
            color="$mutedForeground"
            textAlign="center"
            letterSpacing={0}
            numberOfLines={1}
          >
            {t("hotspots.empty", "No commute spots visited in this period.")}
          </Paragraph>
        </YStack>
      )}
    </YStack>
  );
};
