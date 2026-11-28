import * as Location from "expo-location";
import { Tabs, useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";

import { GeofenceMapScreen } from "@spendspot/core-logic/components/geofence-map/geofence-map-screen";
import type { MapCoordinate, TransitSpot } from "@spendspot/core-logic/components/geofence-map/types";
import i18n from "@spendspot/core-logic/i18n";
import { useAuthSession } from "@spendspot/core-logic/providers/auth-session-provider";
import { getSavedTransitSpots, subscribeToSavedSpotsUpdates } from "@spendspot/core-logic/services/spots-service";
import { toast } from "@spendspot/ui-components/toast";

import { dashboardScreenOptions } from "./_layout";

/**
 * Spots & Transit Map route tab (Screen 05).
 * Real-time map viewport, geofence radius rings, and expandable bottom sheet list
 * powered directly by Supabase `saved_spots` database table and GPS awareness.
 */
export default function SpotsRoute() {
  const { session, profile } = useAuthSession();
  const userId = session?.user?.id || profile?.user_id || "";

  const [spots, setSpots] = useState<TransitSpot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Asynchronously retrieve current device GPS coordinates if permission granted
  const getUserCoordinates = async (): Promise<MapCoordinate | null> => {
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

  // Initial load of saved spots from Supabase
  useEffect(() => {
    let isMounted = true;

    void getUserCoordinates().then((coords) => {
      if (!isMounted) return;

      void getSavedTransitSpots(userId, coords)
        .then((res) => {
          if (isMounted) {
            if (res.success && res.data) {
              setSpots(res.data);
            }
            setIsLoading(false);
          }
        })
        .catch(() => {
          if (isMounted) {
            setIsLoading(false);
          }
        });
    });

    return () => {
      isMounted = false;
    };
  }, [userId]);

  // Re-fetch spots when returning to the Spots tab
  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      void getUserCoordinates().then((coords) => {
        if (!isMounted) return;

        void getSavedTransitSpots(userId, coords).then((res) => {
          if (isMounted && res.success && res.data) {
            setSpots(res.data);
          }
        });
      });

      return () => {
        isMounted = false;
      };
    }, [userId])
  );

  // Real-time subscription to saved_spots table changes
  useEffect(() => {
    if (!userId) return;

    const unsubscribe = subscribeToSavedSpotsUpdates(userId, () => {
      void getUserCoordinates().then((coords) => {
        void getSavedTransitSpots(userId, coords).then((res) => {
          if (res.success && res.data) {
            setSpots(res.data);
          }
        });
      });
    });

    return () => {
      unsubscribe();
    };
  }, [userId]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const coords = await getUserCoordinates();
      const res = await getSavedTransitSpots(userId, coords);
      if (res.success && res.data) {
        setSpots(res.data);
      }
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
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        onSelectSpot={handleSelectSpot}
        onAddSpotPress={handleAddSpotPress}
        onRecenterPress={handleRecenterPress}
      />
    </>
  );
}
