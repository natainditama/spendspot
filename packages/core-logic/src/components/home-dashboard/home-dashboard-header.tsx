import React from "react";
import { useTranslation } from "react-i18next";

import { Avatar } from "@spendspot/ui-components/avatar";
import { Badge } from "@spendspot/ui-components/badge";
import { XStack, YStack } from "@spendspot/ui-components/stacks";
import { Paragraph, SizableText } from "@spendspot/ui-components/typography";

interface HomeDashboardHeaderProps {
  userName?: string;
  avatarUrl?: string | null;
  currencyCode?: string;
  currencySymbol?: string;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

/**
 * Screen 04 User Greeting & Live Status header section.
 * Top action bar (Screen title, notification bell, profile button) is handled
 * natively by Expo Router header in _layout.tsx.
 * Uses the Design System Avatar component with live status badge.
 */
export const HomeDashboardHeader = ({
  userName = "Nata",
  avatarUrl,
  currencyCode = "IDR",
  onProfilePress,
}: HomeDashboardHeaderProps) => {
  const { t } = useTranslation("home-dashboard");

  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "SS";

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) {
      return t("header.greeting", { name: userName, defaultValue: `Good morning, ${userName}` });
    }
    if (hour < 18) {
      return t("header.greetingAfternoon", { name: userName, defaultValue: `Good afternoon, ${userName}` });
    }
    return t("header.greetingEvening", { name: userName, defaultValue: `Good evening, ${userName}` });
  };

  return (
    <XStack width="100%" alignItems="flex-end" justifyContent="space-between" gap="$3">
      <XStack gap="$2" alignItems="center" flex={1} minWidth={0}>
        {/* User Presence Avatar */}
        <Avatar size="lg" onPress={onProfilePress} flexShrink={0}>
          {avatarUrl ? <Avatar.Image source={{ uri: avatarUrl }} /> : null}
          <Avatar.Fallback>{initials}</Avatar.Fallback>
          <Avatar.Badge />
        </Avatar>

        {/* Category & Greeting Text */}
        <YStack flex={1} minWidth={0}>
          <Paragraph
            size="$1"
            fontWeight="700"
            color="$mutedForeground"
            letterSpacing={0.8}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {t("header.category")}
          </Paragraph>
          <SizableText
            size="$5"
            fontWeight="700"
            color="$foreground"
            letterSpacing={-0.2}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {getGreeting()}
          </SizableText>
        </YStack>
      </XStack>

      <XStack flexShrink={0}>
        {/* Currency Pill Badge */}
        <Badge variant="secondary" borderRadius="$full">
          {currencyCode}
        </Badge>
      </XStack>
    </XStack>
  );
};

HomeDashboardHeader.displayName = "HomeDashboardHeader";
