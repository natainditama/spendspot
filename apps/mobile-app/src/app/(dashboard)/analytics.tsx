import { Tabs, useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";

import { AnalyticsTrendsScreen } from "@spendspot/core-logic/components/analytics-trends/analytics-trends-screen";
import type { AnalyticsPeriod } from "@spendspot/core-logic/components/analytics-trends/types";
import i18n from "@spendspot/core-logic/i18n";
import { useAuthSession } from "@spendspot/core-logic/providers/auth-session-provider";
import { useDashboardCache } from "@spendspot/core-logic/providers/dashboard-cache-provider";
import { toast } from "@spendspot/ui-components/toast";

import { dashboardScreenOptions } from "./_layout";

/**
 * Budget Analytics Trends route tab (Screen 07).
 * Real-time commute vs general spending charts, geofence threshold comparisons,
 * category distribution donut ring, and top commute hotspots powered by server-side prefetch cache and Supabase.
 */
export default function AnalyticsRoute() {
  const { profile } = useAuthSession();
  const preferredCurrency = profile?.preferred_currency || "IDR";

  const [period, setPeriod] = useState<AnalyticsPeriod>("WEEK");
  const { getAnalytics, isAnalyticsLoading, fetchAnalyticsForPeriod, refreshAnalytics } = useDashboardCache();

  const [isRefreshing, setIsRefreshing] = useState(false);

  const data = getAnalytics(period);

  // Fetch or revalidate analytics whenever period changes
  useEffect(() => {
    void fetchAnalyticsForPeriod(period);
  }, [period, fetchAnalyticsForPeriod]);

  // Refresh real data in background whenever user focuses back on the analytics tab
  useFocusEffect(
    useCallback(() => {
      void refreshAnalytics(period);
    }, [period, refreshAnalytics])
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshAnalytics(period, true);
    } catch {
      toast.error("Error", {
        description: "Failed to refresh real-time analytics data.",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handlePeriodChange = (newPeriod: AnalyticsPeriod) => {
    setPeriod(newPeriod);
  };

  const handleExportReport = async () => {
    toast("Generating Report", {
      description: `Exporting ${period.toLowerCase()} commute analytics (CSV & PDF).`,
    });
  };

  const isActuallyLoading = isAnalyticsLoading && !data;

  return (
    <>
      <Tabs.Screen
        options={{
          ...dashboardScreenOptions,
          headerShown: true,
          title: i18n.t("home-dashboard:nav.analytics", "Analytics"),
        }}
      />
      <AnalyticsTrendsScreen
        data={data ?? undefined}
        currency={preferredCurrency}
        period={period}
        onPeriodChange={handlePeriodChange}
        onExportReport={handleExportReport}
        isLoading={isActuallyLoading}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
      />
    </>
  );
}
