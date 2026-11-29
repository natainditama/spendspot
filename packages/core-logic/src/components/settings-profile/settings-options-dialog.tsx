import React from "react";
import { Pressable, ScrollView } from "react-native";

import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from "@spendspot/ui-components/dialog";
import { Check } from "@spendspot/ui-components/icons";
import { XStack, YStack } from "@spendspot/ui-components/stacks";
import { Paragraph, SizableText } from "@spendspot/ui-components/typography";

import type { SettingsOptionsDialogProps } from "./types";

/**
 * Clean modal options picker dialog for choosing language, currency, and spot radius.
 */
export function SettingsOptionsDialog<T extends string | number>({
  open,
  onOpenChange,
  title,
  description,
  options,
  selectedValue,
  onSelect,
}: SettingsOptionsDialogProps<T>) {
  const handleItemPress = (value: T) => {
    onSelect(value);
    onOpenChange(false);
  };

  return (
    <DialogRoot open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay key="settings-options-overlay" />
        <DialogContent
          key="settings-options-content"
          maxWidth={380}
          width="92%"
          borderRadius="$4"
          padding="$5"
          gap="$4"
        >
          <DialogHeader gap="$1.5">
            <DialogTitle size="$5" fontWeight="700">
              {title}
            </DialogTitle>
            {description ? (
              <DialogDescription size="$2" color="$mutedForeground">
                {description}
              </DialogDescription>
            ) : null}
            <DialogClose />
          </DialogHeader>

          <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
            <YStack gap="$1.5">
              {options.map((opt) => {
                const isSelected = opt.value === selectedValue;

                return (
                  <Pressable key={String(opt.value)} onPress={() => handleItemPress(opt.value)}>
                    {({ pressed }) => (
                      <XStack
                        alignItems="center"
                        justifyContent="space-between"
                        paddingVertical="$3"
                        paddingHorizontal="$3.5"
                        borderRadius="$3"
                        backgroundColor={isSelected ? "$secondary" : pressed ? "$muted" : "transparent"}
                        borderWidth="$px"
                        borderColor={isSelected ? "$border" : "transparent"}
                      >
                        <YStack flex={1} gap="$0.5">
                          <XStack alignItems="center" gap="$2">
                            <SizableText size="$3" fontWeight={isSelected ? "700" : "500"} color="$foreground">
                              {opt.label}
                            </SizableText>
                            {opt.badge ? (
                              <XStack
                                backgroundColor="$muted"
                                paddingHorizontal="$1.5"
                                paddingVertical="$0.5"
                                borderRadius="$2"
                              >
                                <SizableText size="$1" fontWeight="600" color="$mutedForeground">
                                  {opt.badge}
                                </SizableText>
                              </XStack>
                            ) : null}
                          </XStack>

                          {opt.description ? (
                            <Paragraph size="$1" color="$mutedForeground">
                              {opt.description}
                            </Paragraph>
                          ) : null}
                        </YStack>

                        {isSelected ? <Check size={18} color="$foreground" /> : null}
                      </XStack>
                    )}
                  </Pressable>
                );
              })}
            </YStack>
          </ScrollView>
        </DialogContent>
      </DialogPortal>
    </DialogRoot>
  );
}
