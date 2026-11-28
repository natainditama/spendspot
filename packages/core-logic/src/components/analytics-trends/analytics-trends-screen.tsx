import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { RefreshControl, ScrollView } from "react-native";

import { Button } from "@spendspot/ui-components/button";
import { Download } from "@spendspot/ui-components/icons";
import { YStack } from "@spendspot/ui-components/stacks";
import { SizableText } from "@spendspot/ui-components/typography";

import { AnalyticsCategoryDistribution } from "./analytics-category-distribution";
import { AnalyticsHotspotsCard } from "./analytics-hotspots-card";
import { AnalyticsPeriodSelector } from "./analytics-period-selector";
import { AnalyticsSummaryCards } from "./analytics-summary-cards";
import { AnalyticsTrajectoryCard } from "./analytics-trajectory-card";
import type { AnalyticsPeriod, AnalyticsTrendsData, AnalyticsTrendsScreenProps } from "./types";

/**
 * Screen 07: Budget Analytics Trends.
 * Comprehensive financial analytics and commute trend visualization comparing commute
 * versus general expenses across custom time windows (Day, Week, Month, Year).
 *
 * Direct real-time data implementation without mockups:
 * - Timeframe switcher (Day, Week, Month, Year)
 * - 2-column metrics summary cards
 * - Daily commute trajectory stacked bar chart with threshold reference line
 * - Category breakdown donut ring and proportional list
 * - Top 3 commute hotspots ranking
 * - Full-width "Export CSV / PDF Report" action button
 */
export const AnalyticsTrendsScreen = ({
  data,
  currency = "IDR",
  period = "WEEK",
  onPeriodChange,
  onExportReport,
  isLoading = false,
  onRefresh,
  isRefreshing = false,
  testID = "analytics-trends-screen",
}: AnalyticsTrendsScreenProps) => {
  const { t } = useTranslation("analytics-trends");
  const [internalPeriod, setInternalPeriod] = useState<AnalyticsPeriod>(period);
  const [isExporting, setIsExporting] = useState(false);

  // Active timeframe selector state
  const currentPeriod = onPeriodChange ? period : internalPeriod;
  const handlePeriodChange = (newPeriod: AnalyticsPeriod) => {
    if (onPeriodChange) {
      onPeriodChange(newPeriod);
    } else {
      setInternalPeriod(newPeriod);
    }
  };

  // Real-time analytics payload with zeroed fallback structure when loading or no data
  const fallbackData: AnalyticsTrendsData = {
    period: currentPeriod,
    currency,
    metrics: {
      totalCommute: 0,
      commuteTrendPercent: 0,
      isCommuteTrendUp: true,
      avgDailySpend: 0,
      dailyCap: 100000,
      isUnderCap: true,
    },
    trajectory: {
      capAmount: 100000,
      days: [],
    },
    distribution: {
      totalSpend: 0,
      periodLabel: "7 days",
      activeCategoriesCount: 0,
      categories: [],
    },
    hotspots: {
      timeframeLabel: "Past 7 days",
      items: [],
    },
  };

  const activeData = data ?? fallbackData;

  const handleExport = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      if (onExportReport) {
        await onExportReport();
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled={true}
      keyboardShouldPersistTaps="handled"
      testID={testID}
      refreshControl={
        onRefresh ? <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor="#000000" /> : undefined
      }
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
        {/* 1. Timeframe Segmented Control (Day, Week, Month, Year) */}
        <AnalyticsPeriodSelector selectedPeriod={currentPeriod} onSelectPeriod={handlePeriodChange} />

        {/* 2. 2-Column Summary Cards (Total Commute & Avg Daily Spend) */}
        <AnalyticsSummaryCards metrics={activeData.metrics} currency={activeData.currency} />

        {/* 3. Commute Trajectory Stacked Bar Chart */}
        <AnalyticsTrajectoryCard trajectory={activeData.trajectory} currency={activeData.currency} />

        {/* 4. Category Breakdown Donut Ring & Distribution Rows */}
        <AnalyticsCategoryDistribution distribution={activeData.distribution} currency={activeData.currency} />

        {/* 5. Top Commute Hotspots Ranked List */}
        <AnalyticsHotspotsCard hotspots={activeData.hotspots} currency={activeData.currency} />

        {/* 6. Footer Action: Export CSV / PDF Report */}
        <YStack width="100%" marginTop="$2">
          <Button
            height={44}
            width="100%"
            variant="outline"
            borderRadius="$4"
            borderColor="$border"
            backgroundColor="$card"
            onPress={handleExport}
            disabled={isExporting || isLoading}
            pressStyle={{ opacity: 0.8, scale: 0.99 }}
            accessibilityRole="button"
            accessibilityLabel={t("export.button", "Export CSV / PDF Report")}
          >
            <Download size={16} color="$foreground" style={{ marginRight: 8 }} />
            <SizableText size="$3" fontWeight="700" color="$foreground" letterSpacing={0} numberOfLines={1}>
              {isExporting
                ? t("export.preparing", "Preparing report...")
                : t("export.button", "Export CSV / PDF Report")}
            </SizableText>
          </Button>
        </YStack>
      </YStack>
    </ScrollView>
  );
};
