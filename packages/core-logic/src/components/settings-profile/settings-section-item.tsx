import React from "react";
import { Pressable } from "react-native";

import { ChevronRight } from "@spendspot/ui-components/icons";
import { XStack, YStack } from "@spendspot/ui-components/stacks";
import { Switch } from "@spendspot/ui-components/switch";
import { Paragraph, SizableText } from "@spendspot/ui-components/typography";

import type { SettingsSectionItemProps } from "./types";

/**
 * Standardized settings row item conforming to Screen 09 specification.
 * Supports navigation chevrons, interactive toggle switches, and action triggers.
 */
export const SettingsSectionItem = ({
  icon,
  iconBgColor = "$secondary",
  title,
  subtitle,
  value,
  type = "navigation",
  checked = false,
  onCheckedChange,
  onPress,
  isDestructive = false,
  disabled = false,
  testID = "settings-section-item",
}: SettingsSectionItemProps) => {
  const isInteractive = (type === "navigation" || type === "action") && !!onPress && !disabled;

  const content = (
    <XStack
      alignItems="center"
      justifyContent="space-between"
      paddingVertical="$3.5"
      paddingHorizontal="$4"
      backgroundColor="$card"
      gap="$3"
      opacity={disabled ? 0.5 : 1}
      testID={testID}
    >
      {/* Left: Icon container and Label text */}
      <XStack flex={1} alignItems="center" gap="$3">
        <YStack
          width={38}
          height={38}
          borderRadius="$3"
          backgroundColor={iconBgColor as any}
          alignItems="center"
          justifyContent="center"
        >
          {icon}
        </YStack>

        <YStack flex={1} gap="$0.5">
          <SizableText
            size="$3"
            fontWeight="600"
            color={isDestructive ? "$destructive" : "$foreground"}
            numberOfLines={1}
          >
            {title}
          </SizableText>

          {subtitle ? (
            <Paragraph size="$1" color="$mutedForeground" numberOfLines={1}>
              {subtitle}
            </Paragraph>
          ) : null}
        </YStack>
      </XStack>

      {/* Right: Toggle Switch or Navigation Chevron */}
      {type === "toggle" ? (
        <Switch size="sm" checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
      ) : type === "navigation" ? (
        <XStack alignItems="center" gap="$1.5">
          {value ? (
            <SizableText size="$3" color="$mutedForeground" fontWeight="500">
              {value}
            </SizableText>
          ) : null}
          <ChevronRight size={16} color="$mutedForeground" />
        </XStack>
      ) : (
        <ChevronRight size={16} color={isDestructive ? "$destructive" : "$mutedForeground"} />
      )}
    </XStack>
  );

  if (isInteractive) {
    return (
      <Pressable onPress={onPress} disabled={disabled}>
        {({ pressed }) => <YStack opacity={pressed ? 0.75 : 1}>{content}</YStack>}
      </Pressable>
    );
  }

  return content;
};
