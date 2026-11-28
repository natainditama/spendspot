import React from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, useWindowDimensions } from "react-native";

import { Badge } from "@spendspot/ui-components/badge";
import { Button } from "@spendspot/ui-components/button";
import { MapPin, Plus } from "@spendspot/ui-components/icons";
import { Item } from "@spendspot/ui-components/item";
import { XStack, YStack } from "@spendspot/ui-components/stacks";
import { Paragraph, SizableText } from "@spendspot/ui-components/typography";

import { GeofenceSpotItem } from "./geofence-spot-item";
import type { GeofenceBottomSheetProps } from "./types";

/**
 * Bottom Sheet card displaying saved transit spots with "+ Add Spot" action button (Screen 05).
 * Built with pure XStack and YStack layout primitives.
 * Features bounded pixel-height container, responsive vertical scrolling, and real-time empty state.
 */
export const GeofenceBottomSheet = ({
  spots,
  activeSpotId,
  selectedSpotId,
  onSelectSpot,
  onAddSpotPress,
  open = true,
}: GeofenceBottomSheetProps) => {
  const { t } = useTranslation("geofence-map");
  const { height: screenHeight } = useWindowDimensions();
  const currentActiveId = activeSpotId ?? selectedSpotId;

  if (!open) {
    return null;
  }

  // Exact pixel height to guarantee bounded flex layout for child ScrollView on Android & iOS
  const sheetHeight = Math.min(420, Math.max(340, Math.round(screenHeight * 0.46)));

  return (
    <YStack
      gap="$4"
      left={0}
      right={0}
      bottom={0}
      zIndex={50}
      elevation={8}
      pointerEvents="auto"
      position="absolute"
      borderWidth="$px"
      borderColor="$border"
      height={sheetHeight}
      borderTopLeftRadius="$6"
      borderTopRightRadius="$6"
      borderBottomWidth={0}
      paddingTop="$6"
      paddingBottom="$6"
      paddingHorizontal="$4"
      backgroundColor="$card"
      shadowColor="#000"
      shadowRadius={12}
      shadowOpacity={0.1}
      shadowOffset={{ width: 0, height: -3 }}
    >
      {/* Header Row: Title, Count Badge, Description, and Add Spot Action */}
      <XStack gap="$2" width="100%" alignItems="center" justifyContent="space-between">
        <YStack flex={1} gap={0} alignItems="flex-start" justifyContent="flex-start">
          <XStack gap="$2" alignItems="center" justifyContent="flex-start">
            <SizableText size="$6" fontWeight="800" color="$foreground" letterSpacing={-0.3} numberOfLines={1}>
              {t("bottomSheet.title", "Saved Transit Spots")}
            </SizableText>
            <Badge variant="secondary" fontSize="$1" borderRadius="$full">
              {spots.length}
            </Badge>
          </XStack>

          <SizableText size="$2" fontWeight="400" color="$mutedForeground" letterSpacing={-0.2} numberOfLines={1}>
            {t("bottomSheet.description", "Geofence areas and auto-payment presets")}
          </SizableText>
        </YStack>

        <YStack gap={0} alignItems="center" justifyContent="center">
          <Button
            size="$sm"
            variant="primary"
            borderRadius="$full"
            onPress={onAddSpotPress}
            paddingVertical="$2"
            paddingHorizontal="$3.5"
            pressStyle={{ opacity: 0.8, scale: 0.98 }}
            accessibilityLabel={t("bottomSheet.addSpot", "Add Spot")}
          >
            <XStack gap="$1.5" alignItems="center">
              <Plus size={14} color="$primaryForeground" />
              <SizableText size="$2" fontWeight="700" color="$primaryForeground" letterSpacing={0} numberOfLines={1}>
                {t("bottomSheet.addSpot", "Add Spot")}
              </SizableText>
            </XStack>
          </Button>
        </YStack>
      </XStack>

      {/* Transit Spots Content: Scrollable List or Empty State */}
      {spots.length === 0 ? (
        <YStack flex={1} alignItems="center" justifyContent="center" paddingVertical="$6" gap="$2">
          <YStack
            width={52}
            height={52}
            borderRadius="$full"
            alignItems="center"
            justifyContent="center"
            backgroundColor="$secondary"
          >
            <MapPin size={24} color="$mutedForeground" />
          </YStack>
          <SizableText
            size="$3"
            fontWeight="700"
            color="$foreground"
            textAlign="center"
            letterSpacing={0}
            numberOfLines={1}
          >
            {t("bottomSheet.emptyTitle", "No Saved Transit Spots")}
          </SizableText>
          <Paragraph
            size="$2"
            fontWeight="500"
            color="$mutedForeground"
            textAlign="center"
            maxWidth={260}
            letterSpacing={0}
            numberOfLines={1}
          >
            {t("bottomSheet.emptyDescription", "Saved spots will appear here automatically with geofencing.")}
          </Paragraph>
        </YStack>
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          nestedScrollEnabled={true}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
        >
          <Item.Group
            gap={0}
            overflow="hidden"
            borderRadius="$4"
            borderWidth="$px"
            borderColor="$border"
            backgroundColor="$card"
          >
            {spots.map((spot, index) => (
              <React.Fragment key={spot.id}>
                <GeofenceSpotItem
                  spot={spot}
                  isActive={spot.id === currentActiveId}
                  onPress={() => onSelectSpot?.(spot)}
                />
                {index < spots.length - 1 && <Item.Separator marginVertical={0} />}
              </React.Fragment>
            ))}
          </Item.Group>
        </ScrollView>
      )}
    </YStack>
  );
};
