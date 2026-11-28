import { Tabs, useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";

import { AnalyticsTrendsScreen } from "@spendspot/core-logic/components/analytics-trends/analytics-trends-screen";
import type { AnalyticsPeriod, AnalyticsTrendsData } from "@spendspot/core-logic/components/analytics-trends/types";
import i18n from "@spendspot/core-logic/i18n";
import { useAuthSession } from "@spendspot/core-logic/providers/auth-session-provider";
import { getAnalyticsTrendsData } from "@spendspot/core-logic/services/analytics-service";
import { toast } from "@spendspot/ui-components/toast";

import { dashboardScreenOptions } from "./_layout";

/**
 * Budget Analytics Trends route tab (Screen 07).
 * Real-time commute vs general spending charts, geofence threshold comparisons,
 * category distribution donut ring, and top commute hotspots powered by Supabase.
 */
export default function AnalyticsRoute() {
  const { session, profile } = useAuthSession();
  const userId = session?.user?.id || profile?.user_id || "";
  const preferredCurrency = profile?.preferred_currency || "IDR";

  const [period, setPeriod] = useState<AnalyticsPeriod>("WEEK");
  const [data, setData] = useState<AnalyticsTrendsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Asynchronously fetch real analytics data on mount or when period changes
  useEffect(() => {
    let isMounted = true;

    void getAnalyticsTrendsData({
      userId,
      period,
      currency: preferredCurrency,
    })
      .then((res) => {
        if (isMounted) {
          if (res.success && res.data) {
            setData(res.data);
          }
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [userId, period, preferredCurrency]);

  // Refresh real data whenever user focuses back on the analytics tab
  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      void getAnalyticsTrendsData({
        userId,
        period,
        currency: preferredCurrency,
      }).then((res) => {
        if (isMounted && res.success && res.data) {
          setData(res.data);
        }
      });

      return () => {
        isMounted = false;
      };
    }, [userId, period, preferredCurrency])
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const res = await getAnalyticsTrendsData({
        userId,
        period,
        currency: preferredCurrency,
      });
      if (res.success && res.data) {
        setData(res.data);
      }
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
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
      />
    </>
  );
}
