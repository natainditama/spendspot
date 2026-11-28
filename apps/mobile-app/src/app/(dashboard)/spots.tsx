import { Tabs, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";

import { GeofenceMapScreen } from "@spendspot/core-logic/components/geofence-map/geofence-map-screen";
import type { TransitSpot } from "@spendspot/core-logic/components/geofence-map/types";
import i18n from "@spendspot/core-logic/i18n";
import { useDashboardCache } from "@spendspot/core-logic/providers/dashboard-cache-provider";
import { toast } from "@spendspot/ui-components/toast";

import { dashboardScreenOptions } from "./_layout";

/**
 * Spots & Transit Map route tab (Screen 05).
 * Real-time map viewport, geofence radius rings, and expandable bottom sheet list
 * powered directly by server-side prefetch cache, Supabase `saved_spots`, and GPS awareness.
 */
export default function SpotsRoute() {
  const { spots, isSpotsLoading, refreshSpots } = useDashboardCache();
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Re-validate spots in background when returning to the Spots tab
  useFocusEffect(
    useCallback(() => {
      void refreshSpots();
    }, [refreshSpots])
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshSpots(true);
    } catch {
      toast.error("Error", {
        description: "Failed to reload transit spots.",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSelectSpot = (spot: TransitSpot) => {
    toast(spot.name, {
      description: `${spot.categoryLabel} • ${spot.radiusMeters}m geofence • ${spot.defaultPayment}`,
    });
  };

  const handleAddSpotPress = () => {
    toast("Add Transit Spot", {
      description: "Define a new commute location with 30m–300m radius.",
    });
  };

  const handleRecenterPress = () => {
    toast("GPS Locked", {
      description: "Centered on nearest verified transit corridor.",
    });
  };

  const isActuallyLoading = isSpotsLoading && spots.length === 0;

  return (
    <>
      <Tabs.Screen
        options={{
          ...dashboardScreenOptions,
          title: i18n.t("geofence-map:header.title", "Spot and Map"),
        }}
      />
      <GeofenceMapScreen
        spots={spots}
        isLoading={isActuallyLoading}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        onSelectSpot={handleSelectSpot}
        onAddSpotPress={handleAddSpotPress}
        onRecenterPress={handleRecenterPress}
      />
    </>
  );
}
