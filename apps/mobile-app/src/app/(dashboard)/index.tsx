import * as Location from "expo-location";
import { Tabs, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";

import { HomeDashboardScreen } from "@spendspot/core-logic/components/home-dashboard/home-dashboard-screen";
import type { HomeDashboardSummary } from "@spendspot/core-logic/components/home-dashboard/types";
import { CURRENCY_BUDGET_CONFIG, DEFAULT_CURRENCY } from "@spendspot/core-logic/constants/budget-configs";
import { formatCurrency } from "@spendspot/core-logic/lib/utils/format-currency";
import { useAuthSession } from "@spendspot/core-logic/providers/auth-session-provider";
import {
  getDashboardSummary,
  logCommuteTicket,
  subscribeToDashboardUpdates,
  type Coordinates,
} from "@spendspot/core-logic/services/dashboard-service";
import { toast } from "@spendspot/ui-components/toast";

import { dashboardScreenOptions } from "./_layout";

/**
 * Home Dashboard route screen (Screen 04).
 * Real-time daily budget ring, geofence detection, quick actions, and expense feeds
 * fully integrated with Supabase database tables and real-time subscription channels.
 */
export default function HomeDashboardRoute() {
  const router = useRouter();
  const { session, profile, refreshProfile } = useAuthSession();

  const [summary, setSummary] = useState<HomeDashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isWarningDismissed, setIsWarningDismissed] = useState(false);

  const userId = session?.user?.id || profile?.user_id || "";

  // Loads current user location if permission is granted
  const getUserCoordinates = async (): Promise<Coordinates | null> => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status === "granted") {
        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        return {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
      }
      return null;
    } catch {
      return null;
    }
  };

  const loadDashboardData = useCallback(
    async (showRefreshingState = false) => {
      if (!userId) {
        setIsLoading(false);
        return;
      }

      if (showRefreshingState) {
        setIsRefreshing(true);
      }

      try {
        const coords = await getUserCoordinates();
        const response = await getDashboardSummary(userId, coords);

        if (response.success && response.data) {
          setSummary(response.data);
        } else if (response.errors) {
          console.warn("[SpendSpot Dashboard] Failed to load summary:", response.message);
        }
      } catch (err) {
        console.error("[SpendSpot Dashboard] Unexpected error loading dashboard:", err);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [userId]
  );

  // Live real-time subscription for transactions changes
  useEffect(() => {
    if (!userId) return;

    // Subscribe to live transactions updates via Supabase Realtime channel
    const unsubscribe = subscribeToDashboardUpdates(userId, () => {
      console.log("[SpendSpot Dashboard] Real-time transaction change received. Reloading...");
      void loadDashboardData();
    });

    return () => {
      unsubscribe();
    };
  }, [userId, loadDashboardData]);

  // Re-fetch fresh data whenever the screen tab regains focus (e.g. returning from Add Transaction modal)
  useFocusEffect(
    useCallback(() => {
      void loadDashboardData();
      void refreshProfile();
    }, [loadDashboardData, refreshProfile])
  );

  const handleRefresh = () => {
    void loadDashboardData(true);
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
        void loadDashboardData();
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
        isLoading={isLoading}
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
