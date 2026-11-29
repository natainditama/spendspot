import React from "react";
import { Pressable } from "react-native";

import { Avatar } from "@spendspot/ui-components/avatar";
import { ChevronRight, Zap } from "@spendspot/ui-components/icons";
import { XStack, YStack } from "@spendspot/ui-components/stacks";
import { Paragraph, SizableText } from "@spendspot/ui-components/typography";

import type { SettingsProfileCardProps } from "./types";

/**
 * Extracts 1-2 uppercase initial characters from a user's full name.
 */
function getInitials(name: string): string {
  if (!name.trim()) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * User Profile Hero Card (Screen 09).
 * Features user avatar/initials, full name, email, and subscription plan badge.
 */
export const SettingsProfileCard = ({
  name,
  email,
  avatarUrl,
  badgeLabel = "Pro: Commute Smart",
  onPress,
  testID = "settings-profile-card",
}: SettingsProfileCardProps) => {
  const initials = getInitials(name);

  return (
    <Pressable onPress={onPress} disabled={!onPress} testID={testID}>
      {({ pressed }) => (
        <XStack
          alignItems="center"
          justifyContent="space-between"
          padding="$4"
          backgroundColor="$card"
          borderRadius="$4"
          borderWidth="$px"
          borderColor="$border"
          opacity={pressed ? 0.85 : 1}
          gap="$3.5"
        >
          {/* Avatar / Initials circle */}
          {avatarUrl ? (
            <Avatar size="lg">
              <Avatar.Image src={avatarUrl} alt={name} />
              <Avatar.Fallback backgroundColor="#18181b">
                <SizableText color="#ffffff" fontWeight="700" size="$4">
                  {initials}
                </SizableText>
              </Avatar.Fallback>
            </Avatar>
          ) : (
            <YStack
              width={56}
              height={56}
              borderRadius="$full"
              backgroundColor="#18181b"
              alignItems="center"
              justifyContent="center"
            >
              <SizableText color="#ffffff" fontWeight="800" size="$5" letterSpacing={0.5}>
                {initials}
              </SizableText>
            </YStack>
          )}

          {/* User Details */}
          <YStack flex={1} gap="$1" justifyContent="center">
            <SizableText size="$5" fontWeight="700" color="$foreground" numberOfLines={1}>
              {name || "User"}
            </SizableText>

            <Paragraph size="$2" color="$mutedForeground" numberOfLines={1}>
              {email || "user@spendspot.app"}
            </Paragraph>

            {/* Plan Badge */}
            <XStack
              alignSelf="flex-start"
              alignItems="center"
              gap="$1.5"
              backgroundColor="$secondary"
              paddingHorizontal="$2"
              paddingVertical="$1"
              borderRadius="$full"
              marginTop="$1"
            >
              <Zap size={11} color="$foreground" fill="$foreground" />
              <SizableText size="$1" fontWeight="600" color="$foreground">
                {badgeLabel}
              </SizableText>
            </XStack>
          </YStack>

          {/* Right Chevron */}
          {onPress ? <ChevronRight size={18} color="$mutedForeground" /> : null}
        </XStack>
      )}
    </Pressable>
  );
};
