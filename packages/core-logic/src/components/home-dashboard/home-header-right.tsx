import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";

import { Button } from "@spendspot/ui-components/button";
import { DropdownMenu } from "@spendspot/ui-components/dropdown-menu";
import { Bell, LogOut, User } from "@spendspot/ui-components/icons";
import { XStack, YStack } from "@spendspot/ui-components/stacks";
import { toast } from "@spendspot/ui-components/toast";

import { useAuthSession } from "../../providers/auth-session-provider";
import type { HomeHeaderRightProps } from "./types";

/**
 * Screen 04 Header right action buttons: Notifications bell & User profile shortcut
 * with interactive DropdownMenu revealing user name, email, and sign-out action.
 * Follows 3-word naming convention for core-logic components.
 */
export const HomeHeaderRight = ({
  onNotificationPress,
  onSignOut,
  userName: userNameProp,
  userEmail: userEmailProp,
}: HomeHeaderRightProps) => {
  const { t } = useTranslation("home-dashboard");
  const { user, profile, session, signOut } = useAuthSession();
  const [isOpen, setIsOpen] = useState(false);

  const displayName = userNameProp || profile?.full_name || session?.user?.user_metadata?.full_name || "User";
  const displayEmail = userEmailProp || session?.user?.email || user?.email || "-";

  const handleNotificationPress = () => {
    if (onNotificationPress) {
      onNotificationPress();
    } else {
      toast(t("notifications.title", "Notifications"), {
        description: t("notifications.empty", "No new budget notifications."),
      });
    }
  };

  const handleSignOut = async () => {
    try {
      if (onSignOut) {
        await onSignOut();
      } else {
        await signOut();
      }
      toast.success(t("menu.signOutSuccess", "Signed out successfully"));
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : undefined;
      toast.error(t("menu.signOutError", "Failed to sign out"), {
        description: errorMessage,
      });
    }
  };

  return (
    <XStack gap="$4" alignItems="center" marginRight="$6">
      {/* Notifications Bell Button */}
      <Pressable
        onPress={handleNotificationPress}
        accessibilityRole="button"
        accessibilityLabel={t("notifications.title", "Notifications")}
        android_ripple={{ color: "transparent" }}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
      >
        <Bell size={20} color="$foreground" />
      </Pressable>

      {/* User Profile Dropdown Menu */}
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenu.Trigger asChild>
          <Button
            width={32}
            height={32}
            borderRadius="$full"
            padding={0}
            alignItems="center"
            justifyContent="center"
            backgroundColor="$foreground"
            pressStyle={{ opacity: 0.7 }}
            onPress={() => setIsOpen((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={t("menu.account", "User Profile")}
          >
            <User size={16} color="$background" />
          </Button>
        </DropdownMenu.Trigger>

        <DropdownMenu.Content minWidth={220} elevation="$4" zIndex={1000}>
          <DropdownMenu.Label>{t("menu.account", "Account")}</DropdownMenu.Label>

          {/* User Info (Name & Email) */}
          <DropdownMenu.Item key="user-info" disabled textValue={`${displayName} (${displayEmail})`}>
            <YStack gap="$1" paddingVertical="$1" width="100%">
              <DropdownMenu.ItemTitle fontWeight="700" numberOfLines={1}>
                {displayName}
              </DropdownMenu.ItemTitle>
              <DropdownMenu.ItemSubtitle numberOfLines={1}>{displayEmail}</DropdownMenu.ItemSubtitle>
            </YStack>
          </DropdownMenu.Item>

          <DropdownMenu.Separator />

          {/* Sign Out Action Button */}
          <DropdownMenu.Item
            key="sign-out"
            destructive
            textValue={t("menu.signOut", "Sign Out")}
            onSelect={() => {
              setIsOpen(false);
              void handleSignOut();
            }}
            onPress={() => {
              setIsOpen(false);
              void handleSignOut();
            }}
          >
            <XStack gap="$2" alignItems="center">
              <LogOut size={16} color="$destructive" />
              <DropdownMenu.ItemTitle color="$destructive" fontWeight="600">
                {t("menu.signOut", "Sign Out")}
              </DropdownMenu.ItemTitle>
            </XStack>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu>
    </XStack>
  );
};

HomeHeaderRight.displayName = "HomeHeaderRight";

export { HomeHeaderRight as DashboardHeaderRight };
