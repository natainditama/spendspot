import React from "react";
import { useTranslation } from "react-i18next";
import { RefreshControl, ScrollView } from "react-native";

import { BatteryCharging, Bell, Coins, Languages, LogOut, Target } from "@spendspot/ui-components/icons";
import { Separator } from "@spendspot/ui-components/separator";
import { YStack } from "@spendspot/ui-components/stacks";
import { Paragraph, SizableText } from "@spendspot/ui-components/typography";

import { SettingsProfileCard } from "./settings-profile-card";
import { SettingsSectionItem } from "./settings-section-item";
import type { SettingsProfileScreenProps } from "./types";

/**
 * Screen 09: Settings & Preferences container screen.
 * Streamlined production implementation focusing on core preferences:
 * - User Profile Hero Card
 * - PREFERENCES: Language, Default Currency, Threshold Notifications
 * - GEOFENCE & LOCATION: Default Spot Radius, Battery Saver Geofencing
 * - ACCOUNT: Sign Out
 * - Version and copyright footer
 */
export const SettingsProfileScreen = ({
  name = "User",
  email = "user@spendspot.app",
  avatarUrl,
  preferredCurrency = "IDR",
  preferredLanguage = "en",
  thresholdNotifications = true,
  defaultSpotRadius = 75,
  batterySaverGeofencing = true,
  isPro = true,
  isLoading = false,
  isRefreshing = false,
  onRefresh,
  onCurrencyPress,
  onLanguagePress,
  onSpotRadiusPress,
  onThresholdNotificationsChange,
  onBatterySaverChange,
  onSignOutPress,
  testID = "settings-profile-screen",
}: SettingsProfileScreenProps) => {
  const { t } = useTranslation("settings-profile");

  const languageLabel = preferredLanguage === "id" ? "Bahasa Indonesia" : "English";
  const currencyLabel = preferredCurrency;

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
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
        gap="$5"
        paddingVertical="$5"
        paddingHorizontal="$5"
        backgroundColor="$background"
        justifyContent="flex-start"
        alignItems="stretch"
        width="100%"
      >
        {/* 1. User Profile Hero Card */}
        <SettingsProfileCard
          name={name}
          email={email}
          avatarUrl={avatarUrl}
          badgeLabel={isPro ? t("profile.proBadge", "Pro: Commute Smart") : t("profile.freeBadge", "Free Member")}
        />

        {/* 2. PREFERENCES Section */}
        <YStack gap="$2.5">
          <SizableText size="$2" fontWeight="700" color="$mutedForeground" letterSpacing={0.5}>
            {t("sections.preferences", "PREFERENCES")}
          </SizableText>

          <YStack backgroundColor="$card" borderRadius="$4" borderWidth="$px" borderColor="$border" overflow="hidden">
            {/* Preferred Language */}
            <SettingsSectionItem
              icon={<Languages size={18} color="$foreground" />}
              iconBgColor="#ede9fe"
              title={t("items.language.title", "Preferred Language")}
              value={languageLabel}
              type="navigation"
              onPress={onLanguagePress}
              disabled={isLoading}
            />

            <Separator />

            {/* Default Currency */}
            <SettingsSectionItem
              icon={<Coins size={18} color="$foreground" />}
              iconBgColor="#e0e7ff"
              title={t("items.currency.title", "Default Currency")}
              value={currencyLabel}
              type="navigation"
              onPress={onCurrencyPress}
              disabled={isLoading}
            />

            <Separator />

            {/* Threshold Notifications */}
            <SettingsSectionItem
              icon={<Bell size={18} color="$foreground" />}
              iconBgColor="#fee2e2"
              title={t("items.notifications.title", "Threshold Notifications")}
              subtitle={t("items.notifications.description", "Alerted at 80% and 100% limit")}
              type="toggle"
              checked={thresholdNotifications}
              onCheckedChange={onThresholdNotificationsChange}
              disabled={isLoading}
            />
          </YStack>
        </YStack>

        {/* 3. GEOFENCE & LOCATION Section */}
        <YStack gap="$2.5">
          <SizableText size="$2" fontWeight="700" color="$mutedForeground" letterSpacing={0.5}>
            {t("sections.geofence", "GEOFENCE & LOCATION")}
          </SizableText>

          <YStack backgroundColor="$card" borderRadius="$4" borderWidth="$px" borderColor="$border" overflow="hidden">
            {/* Default Spot Radius */}
            <SettingsSectionItem
              icon={<Target size={18} color="$foreground" />}
              iconBgColor="#f3e8ff"
              title={t("items.spotRadius.title", "Default Spot Radius")}
              value={`${defaultSpotRadius} ${t("items.spotRadius.unit", "meters")}`}
              type="navigation"
              onPress={onSpotRadiusPress}
              disabled={isLoading}
            />

            <Separator />

            {/* Battery Saver Geofencing */}
            <SettingsSectionItem
              icon={<BatteryCharging size={18} color="$foreground" />}
              iconBgColor="#dcfce7"
              title={t("items.batterySaver.title", "Battery Saver Geofencing")}
              subtitle={t("items.batterySaver.description", "Adaptive polling on stationary")}
              type="toggle"
              checked={batterySaverGeofencing}
              onCheckedChange={onBatterySaverChange}
              disabled={isLoading}
            />
          </YStack>
        </YStack>

        {/* 4. ACCOUNT Section */}
        <YStack gap="$2.5">
          <SizableText size="$2" fontWeight="700" color="$mutedForeground" letterSpacing={0.5}>
            {t("sections.account", "ACCOUNT")}
          </SizableText>

          <YStack backgroundColor="$card" borderRadius="$4" borderWidth="$px" borderColor="$border" overflow="hidden">
            <SettingsSectionItem
              icon={<LogOut size={18} color="#ef4444" />}
              iconBgColor="#fee2e2"
              title={t("items.signOut.title", "Sign Out")}
              subtitle={t("items.signOut.description", "End current session on this device")}
              type="action"
              isDestructive={true}
              onPress={onSignOutPress}
              disabled={isLoading}
            />
          </YStack>
        </YStack>

        {/* 5. Footer info */}
        <YStack alignItems="center" gap="$1.5" marginTop="$4" paddingBottom="$4">
          <YStack width={36} height={4} borderRadius="$full" backgroundColor="$border" marginBottom="$2" />
          <SizableText size="$2" color="$mutedForeground" fontWeight="500">
            {t("footer.version", "SpendSpot v1.0.0 (Build 57.0.24)")}
          </SizableText>
          <Paragraph size="$1" color="$mutedForeground" textAlign="center">
            {t("footer.tagline", "Designed for Commute & Budget • spendspot.app")}
          </Paragraph>
        </YStack>
      </YStack>
    </ScrollView>
  );
};
