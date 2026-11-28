import React from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@spendspot/ui-components/button";
import { MapPin, Navigation } from "@spendspot/ui-components/icons";
import { XStack } from "@spendspot/ui-components/stacks";
import { SizableText } from "@spendspot/ui-components/typography";

import type { AddTransactionSpotBannerProps } from "./types";

/**
 * Clean Transit Spot Location Tag Banner.
 * Shows auto-detected geofence spot with 1-tap Unlink or Change capability,
 * avoiding duplicate location buttons on the screen.
 */
export const AddTransactionSpotBanner = ({ spot, onOpenSpotDialog, onUnlinkSpot }: AddTransactionSpotBannerProps) => {
  const { t } = useTranslation("add-transaction");

  if (!spot) {
    return (
      <XStack width="100%" justifyContent="center" alignItems="center">
        <Button
          gap="$2"
          variant="outline"
          buttonSize="default"
          borderRadius="$full"
          paddingHorizontal="$3"
          borderColor="$border"
          onPress={onOpenSpotDialog}
        >
          <MapPin size={16} color="$mutedForeground" />
          <SizableText size="$2" fontWeight="500" color="$mutedForeground" letterSpacing={0} numberOfLines={1}>
            {t("spot.attach")}
          </SizableText>
        </Button>
      </XStack>
    );
  }

  return (
    <XStack
      gap="$3"
      width="100%"
      maxWidth="90%"
      alignSelf="center"
      alignItems="center"
      justifyContent="center"
      backgroundColor="$muted"
      paddingHorizontal="$3"
      paddingVertical="$1.5"
      borderRadius="$full"
    >
      <XStack gap="$1.5" alignItems="center" justifyContent="center">
        <Navigation size={12} color="$foreground" />
        <SizableText
          size="$2"
          maxWidth={180}
          fontWeight="600"
          color="$foreground"
          ellipsizeMode="tail"
          letterSpacing={0}
          numberOfLines={1}
          onPress={onOpenSpotDialog}
        >
          {spot.name}
        </SizableText>
      </XStack>

      <Button
        buttonSize="xs"
        variant="ghost"
        backgroundColor="$muted"
        onPress={onUnlinkSpot}
        accessibilityLabel="Unlink spot"
      >
        <SizableText size="$1" fontWeight="600" color="$mutedForeground" letterSpacing={0} numberOfLines={1}>
          {t("spot.unlink")}
        </SizableText>
      </Button>
    </XStack>
  );
};
