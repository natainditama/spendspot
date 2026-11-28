import { Tabs, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";

import { HomeDashboardScreen } from "@spendspot/core-logic/components/home-dashboard/home-dashboard-screen";
import { CURRENCY_BUDGET_CONFIG, DEFAULT_CURRENCY } from "@spendspot/core-logic/constants/budget-configs";
import { formatCurrency } from "@spendspot/core-logic/lib/utils/format-currency";
import { useAuthSession } from "@spendspot/core-logic/providers/auth-session-provider";
import { useDashboardCache } from "@spendspot/core-logic/providers/dashboard-cache-provider";
import { logCommuteTicket } from "@spendspot/core-logic/services/dashboard-service";
import { toast } from "@spendspot/ui-components/toast";

import { dashboardScreenOptions } from "./_layout";

/**
 * Home Dashboard route screen (Screen 04).
 * Real-time daily budget ring, geofence detection, quick actions, and expense feeds
 * fully integrated with server-side prefetch caching and Supabase realtime channels.
 */
export default function HomeDashboardRoute() {
  const router = useRouter();
  const { session, profile, refreshProfile } = useAuthSession();
  const { summary, isSummaryLoading, refreshDashboard, refreshAll } = useDashboardCache();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isWarningDismissed, setIsWarningDismissed] = useState(false);

  const userId = session?.user?.id || profile?.user_id || "";

  // Re-fetch fresh data in background whenever screen regains focus (e.g. returning from Add Transaction)
  useFocusEffect(
    useCallback(() => {
      void refreshDashboard();
      void refreshProfile();
    }, [refreshDashboard, refreshProfile])
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshDashboard(true);
    setIsRefreshing(false);
  };

  const handleLogTicketPress = async () => {
    if (!summary?.activeGeofence?.spotId) {
      // If no spot is active, guide user to spots management screen
      router.push("/(dashboard)/spots" as never);
      return;
    }

    const { spotId, spotName, loggedAmount, paymentMethod } = summary.activeGeofence;

    try {
      const response = await logCommuteTicket({
        userId,
        spotId,
        spotName,
        amount: loggedAmount,
        paymentMethod: paymentMethod as any,
      });

      if (response.success) {
        const formattedAmount = formatCurrency(loggedAmount, summary.currency);
        toast.success("Ticket Logged!", {
          description: `${spotName} (${formattedAmount}) recorded to daily commute.`,
        });
        void refreshAll();
      } else {
        toast.error("Failed to log ticket", {
          description: response.message,
        });
      }
    } catch (err: any) {
      toast.error("Error", {
        description: err?.message || "Could not record commute ticket.",
      });
    }
  };

  const handleAddExpensePress = () => {
    router.push("/add-transaction" as never);
  };

  const handleScanReceiptPress = () => {
    toast("Scan Receipt", {
      description: "Camera receipt scanner ready. Connect with Vision AI Copilot.",
    });
  };

  const handleAskAIPress = () => {
    router.push("/(dashboard)/advisor" as never);
  };

  const handleNewSpotPress = () => {
    router.push("/(dashboard)/spots" as never);
  };

  const handleSeeAllExpensesPress = () => {
    router.push("/(dashboard)/analytics" as never);
  };

  const handleProfilePress = () => {
    router.push("/(dashboard)/settings" as never);
  };

  const handleNotificationPress = () => {
    toast("Notifications", {
      description: "No new alerts. Your spending is in sync.",
    });
  };

  const handleDismissWarning = () => {
    setIsWarningDismissed(true);
    toast("Alert Dismissed", {
      description: "Commute warning hidden for today.",
    });
  };

  const isActuallyLoading = isSummaryLoading && !summary;

  return (
    <>
      <Tabs.Screen
        options={{
          ...dashboardScreenOptions,
        }}
      />
      <HomeDashboardScreen
        userName={summary?.userName || profile?.full_name || "User"}
        avatarUrl={summary?.avatarUrl || profile?.avatar_url}
        currency={summary?.currency || (profile?.preferred_currency as any) || DEFAULT_CURRENCY}
        spentToday={summary?.spentToday ?? 0}
        dailyCap={summary?.dailyCap ?? (profile?.daily_limit || CURRENCY_BUDGET_CONFIG.IDR.defaultDailyCap)}
        remainingAiQueries={summary?.remainingAiQueries}
        activeGeofence={summary?.activeGeofence}
        recentExpenses={summary?.recentExpenses ?? []}
        isLoading={isActuallyLoading}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        isWarningDismissed={isWarningDismissed}
        onNotificationPress={handleNotificationPress}
        onProfilePress={handleProfilePress}
        onLogTicketPress={handleLogTicketPress}
        onAddExpensePress={handleAddExpensePress}
        onScanReceiptPress={handleScanReceiptPress}
        onAskAIPress={handleAskAIPress}
        onNewSpotPress={handleNewSpotPress}
        onSeeAllExpensesPress={handleSeeAllExpensesPress}
        onDismissWarning={handleDismissWarning}
      />
    </>
  );
}
