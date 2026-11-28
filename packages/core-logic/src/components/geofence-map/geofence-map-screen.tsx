import React, { useRef, useState } from "react";
import { RefreshControl, ScrollView } from "react-native";

import { YStack } from "@spendspot/ui-components/stacks";

import { GeofenceBottomSheet } from "./geofence-bottom-sheet";
import { GeofenceMapViewport } from "./geofence-map-viewport";
import { GeofenceSearchBar } from "./geofence-search-bar";
import type { GeofenceMapScreenProps, GeofenceMapViewportRef, TransitSpot } from "./types";

/**
 * Screen 05 Geofence Spots Map container component.
 * Integrates real-time vector transit map viewport, interactive geofences,
 * floating search/recenter controls, and expandable bottom sheet spot management.
 * Manages single-active spot state synchronized across map markers and list badges.
 */
export const GeofenceMapScreen = ({
  spots = [],
  activeSpotId: propActiveSpotId,
  onSelectSpot,
  onAddSpotPress,
  onRecenterPress,
  onSearchChange,
  isLoading = false,
  onRefresh,
  isRefreshing = false,
  testID = "geofence-map-screen",
}: GeofenceMapScreenProps) => {
  const viewportRef = useRef<GeofenceMapViewportRef>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [userSelectedSpotId, setUserSelectedSpotId] = useState<string | null>(null);
  const [prevPropSpotId, setPrevPropSpotId] = useState(propActiveSpotId);

  if (propActiveSpotId !== prevPropSpotId) {
    setPrevPropSpotId(propActiveSpotId);
    setUserSelectedSpotId(null);
  }

  const activeSpotId = userSelectedSpotId ?? propActiveSpotId ?? spots[0]?.id;

  const handleSearchText = (text: string) => {
    setSearchQuery(text);
    onSearchChange?.(text);
  };

  const handleSpotPress = (spot: TransitSpot) => {
    setUserSelectedSpotId(spot.id);
    viewportRef.current?.focusSpot(spot);
    onSelectSpot?.(spot);
  };

  const handleRecenter = () => {
    viewportRef.current?.recenter();
    onRecenterPress?.();
  };

  const filteredSpots = searchQuery.trim()
    ? spots.filter(
        (s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.defaultPayment.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : spots;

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
        paddingVertical="$0"
        paddingHorizontal="$0"
        backgroundColor="$background"
        justifyContent="center"
        alignItems="stretch"
        width="100%"
      >
        {/* Top Floating Search & Recenter Bar */}
        <GeofenceSearchBar value={searchQuery} onChangeText={handleSearchText} onRecenterPress={handleRecenter} />

        {/* Main Map Viewport Layer */}
        <GeofenceMapViewport
          ref={viewportRef}
          spots={filteredSpots}
          activeSpotId={activeSpotId}
          onSelectSpot={handleSpotPress}
          onRecenterPress={onRecenterPress}
          isLoading={isLoading}
        />

        {/* Expandable Bottom Sheet with Saved Spots */}
        <GeofenceBottomSheet
          spots={filteredSpots}
          activeSpotId={activeSpotId}
          onSelectSpot={handleSpotPress}
          onAddSpotPress={onAddSpotPress}
        />
      </YStack>
    </ScrollView>
  );
};

GeofenceMapScreen.displayName = "GeofenceMapScreen";
