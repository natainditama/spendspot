import React from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, TouchableOpacity } from "react-native";

import { Dialog } from "@spendspot/ui-components/dialog";
import { Check, MapPin, X } from "@spendspot/ui-components/icons";
import { XStack, YStack } from "@spendspot/ui-components/stacks";
import { SizableText } from "@spendspot/ui-components/typography";

import type { AddTransactionSpotDialogProps, TransitSpotSummary } from "./types";

/**
 * Modal Dialog for Transit Spot Selection and Geofence Tagging.
 * Follows the architecture of AuthForgotDialog using spendspot dialog tokens.
 */
export const AddTransactionSpotDialog = ({
  open,
  onOpenChange,
  savedSpots,
  selectedSpotId,
  onSelectSpot,
}: AddTransactionSpotDialogProps) => {
  const { t } = useTranslation("add-transaction");

  const handlePickSpot = (spot: TransitSpotSummary | null) => {
    onSelectSpot(spot);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content width="92%" maxWidth="$80" padding="$5">
        <Dialog.Header>
          <Dialog.Title fontSize="$5" fontWeight="700" color="$foreground" letterSpacing={-0.3} numberOfLines={1}>
            {t("spot.dialogTitle")}
          </Dialog.Title>
          <Dialog.Description
            fontSize="$2"
            fontWeight="400"
            color="$mutedForeground"
            lineHeight={18}
            letterSpacing={0}
            numberOfLines={1}
          >
            {t("spot.dialogSubtitle")}
          </Dialog.Description>
        </Dialog.Header>

        <ScrollView
          style={{ maxHeight: 280, marginVertical: 8 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <YStack gap="$2">
            {/* Option to unlink / no spot */}
            <TouchableOpacity
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={t("spot.noSpot")}
              onPress={() => handlePickSpot(null)}
            >
              <XStack
                borderRadius="$4"
                borderWidth="$px"
                alignItems="center"
                paddingVertical="$3"
                paddingHorizontal="$3"
                justifyContent="space-between"
                backgroundColor={selectedSpotId === null ? "$muted" : "transparent"}
                borderColor={selectedSpotId === null ? "$foreground" : "$border"}
              >
                <XStack alignItems="center" gap="$3" flex={1}>
                  <X size={16} color="$mutedForeground" />
                  <SizableText size="$2" fontWeight="500" color="$foreground" letterSpacing={0} numberOfLines={1}>
                    {t("spot.noSpot")}
                  </SizableText>
                </XStack>
                {selectedSpotId === null && <Check size={16} color="$foreground" />}
              </XStack>
            </TouchableOpacity>

            {/* List of saved spots */}
            {savedSpots.map((spot) => {
              const isSelected = selectedSpotId === spot.id;

              return (
                <TouchableOpacity
                  activeOpacity={0.7}
                  key={`spot-item-${spot.id}`}
                  onPress={() => handlePickSpot(spot)}
                  accessibilityRole="button"
                  accessibilityLabel={spot.name}
                >
                  <XStack
                    borderRadius="$4"
                    borderWidth="$px"
                    alignItems="center"
                    paddingVertical="$3"
                    paddingHorizontal="$3"
                    justifyContent="space-between"
                    backgroundColor={isSelected ? "$muted" : "transparent"}
                    borderColor={isSelected ? "$foreground" : "$border"}
                  >
                    <XStack alignItems="center" gap="$3" flex={1}>
                      <MapPin size={16} color={isSelected ? "$foreground" : "$mutedForeground"} />
                      <YStack flex={1}>
                        <SizableText
                          size="$2"
                          fontWeight={isSelected ? "700" : "600"}
                          color="$foreground"
                          letterSpacing={0}
                          numberOfLines={1}
                        >
                          {spot.name}
                        </SizableText>
                        {spot.radiusMeters && (
                          <SizableText
                            size="$1"
                            fontWeight="400"
                            color="$mutedForeground"
                            letterSpacing={0}
                            numberOfLines={1}
                          >
                            {spot.radiusMeters}m geofence
                          </SizableText>
                        )}
                      </YStack>
                    </XStack>
                    {isSelected && <Check size={16} color="$foreground" />}
                  </XStack>
                </TouchableOpacity>
              );
            })}
          </YStack>
        </ScrollView>
      </Dialog.Content>
    </Dialog>
  );
};
