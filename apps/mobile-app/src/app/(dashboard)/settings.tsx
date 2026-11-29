import { Tabs, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { Alert } from "react-native";

import { SettingsOptionsDialog } from "@spendspot/core-logic/components/settings-profile/settings-options-dialog";
import { SettingsProfileScreen } from "@spendspot/core-logic/components/settings-profile/settings-profile-screen";
import type { OptionDialogItem } from "@spendspot/core-logic/components/settings-profile/types";
import i18n from "@spendspot/core-logic/i18n";
import { useAuthSession } from "@spendspot/core-logic/providers/auth-session-provider";
import { useDashboardCache } from "@spendspot/core-logic/providers/dashboard-cache-provider";
import {
  DEFAULT_APP_SETTINGS,
  getStoredAppSettings,
  saveStoredAppSettings,
  updateUserProfile,
  type StoredAppSettings,
} from "@spendspot/core-logic/services/settings-service";
import { toast } from "@spendspot/ui-components/toast";

import { dashboardScreenOptions } from "./_layout";

/**
 * Settings & Preferences route screen (Screen 09).
 * Streamlined production configuration screen for profile management,
 * regional display preferences, geofence radius tuning, and secure sign out.
 */
export default function SettingsRoute() {
  const t = (key: string, defOrOptions?: any): string => String(i18n.t(`settings-profile:${key}`, defOrOptions));
  const { profile, session, refreshProfile, signOut } = useAuthSession();
  const { refreshAll } = useDashboardCache();

  const userId = session?.user?.id || profile?.user_id || "";

  const [settings, setSettings] = useState<StoredAppSettings>(DEFAULT_APP_SETTINGS);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Dialog picker states
  const [isLanguageDialogOpen, setIsLanguageDialogOpen] = useState(false);
  const [isCurrencyDialogOpen, setIsCurrencyDialogOpen] = useState(false);
  const [isSpotRadiusDialogOpen, setIsSpotRadiusDialogOpen] = useState(false);

  // Load local persistent settings on mount and focus
  const loadLocalSettings = useCallback(async () => {
    const loaded = await getStoredAppSettings();
    setSettings(loaded);
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refreshProfile();
      void loadLocalSettings();
    }, [refreshProfile, loadLocalSettings])
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refreshProfile(), loadLocalSettings()]);
    setIsRefreshing(false);
  };

  // Language options
  const languageOptions: OptionDialogItem<"en" | "id">[] = [
    { value: "en", label: "English", description: "United States (en-US)", badge: "EN" },
    { value: "id", label: "Bahasa Indonesia", description: "Indonesia (id-ID)", badge: "ID" },
  ];

  // Currency options
  const currencyOptions: OptionDialogItem<"IDR" | "USD" | "SGD" | "EUR">[] = [
    { value: "IDR", label: "Indonesian Rupiah", description: "Rupiah Indonesia", badge: "Rp" },
    { value: "USD", label: "US Dollar", description: "United States Dollar", badge: "$" },
    { value: "SGD", label: "Singapore Dollar", description: "Singapore Dollar", badge: "S$" },
    { value: "EUR", label: "Euro", description: "European Union Euro", badge: "€" },
  ];

  // Spot radius options
  const radiusOptions: OptionDialogItem<number>[] = [
    { value: 50, label: "50 meters", description: "Small transit stops & bus bays", badge: "50m" },
    { value: 75, label: "75 meters", description: "Standard MRT / LRT platform (Recommended)", badge: "75m" },
    { value: 100, label: "100 meters", description: "Interchange stations & terminal hubs", badge: "100m" },
    { value: 150, label: "150 meters", description: "Wide railway & commuter junctions", badge: "150m" },
    { value: 200, label: "200 meters", description: "Maximum arrival detection perimeter", badge: "200m" },
  ];

  // Language change handler
  const handleLanguageSelect = async (lang: "en" | "id") => {
    if (!userId || lang === profile?.preferred_language) return;

    setIsUpdating(true);
    try {
      const res = await updateUserProfile(userId, { preferred_language: lang });
      if (res.success) {
        toast.success(t("toasts.languageUpdated", "Language updated"));
        await refreshProfile();
      } else {
        toast.error(t("toasts.errorUpdate", "Failed to update preference"), {
          description: res.message,
        });
      }
    } catch {
      toast.error(t("toasts.errorUpdate", "Failed to update preference"));
    } finally {
      setIsUpdating(false);
    }
  };

  // Currency change handler
  const handleCurrencySelect = async (curr: "IDR" | "USD" | "SGD" | "EUR") => {
    if (!userId || curr === profile?.preferred_currency) return;

    setIsUpdating(true);
    try {
      const res = await updateUserProfile(userId, { preferred_currency: curr });
      if (res.success) {
        toast.success(t("toasts.currencyUpdated", "Currency updated"));
        await Promise.all([refreshProfile(), refreshAll(false)]);
      } else {
        toast.error(t("toasts.errorUpdate", "Failed to update preference"), {
          description: res.message,
        });
      }
    } catch {
      toast.error(t("toasts.errorUpdate", "Failed to update preference"));
    } finally {
      setIsUpdating(false);
    }
  };

  // Spot radius change handler
  const handleSpotRadiusSelect = async (radius: number) => {
    const updated = await saveStoredAppSettings({ defaultSpotRadius: radius });
    setSettings(updated);
    toast.success(
      t("toasts.radiusUpdated", {
        radius,
        defaultValue: `Default spot radius updated to ${radius}m`,
      })
    );
  };

  // Notification threshold toggle handler
  const handleThresholdNotificationsChange = async (enabled: boolean) => {
    const updated = await saveStoredAppSettings({ thresholdNotifications: enabled });
    setSettings(updated);
    toast(
      enabled
        ? t("toasts.notificationsEnabled", "Threshold notifications enabled")
        : t("toasts.notificationsDisabled", "Threshold notifications disabled")
    );
  };

  // Battery saver toggle handler
  const handleBatterySaverChange = async (enabled: boolean) => {
    const updated = await saveStoredAppSettings({ batterySaverGeofencing: enabled });
    setSettings(updated);
    toast(
      enabled
        ? t("toasts.batterySaverEnabled", "Battery saver mode activated")
        : t("toasts.batterySaverDisabled", "Battery saver mode deactivated")
    );
  };

  // Sign out confirmation handler
  const handleSignOutPress = () => {
    Alert.alert(
      t("items.signOut.confirmTitle", "Sign Out"),
      t("items.signOut.confirmMessage", "Are you sure you want to sign out of SpendSpot?"),
      [
        {
          text: t("items.signOut.cancel", "Cancel"),
          style: "cancel",
        },
        {
          text: t("items.signOut.confirm", "Sign Out"),
          style: "destructive",
          onPress: () => {
            void signOut();
          },
        },
      ]
    );
  };

  return (
    <>
      <Tabs.Screen
        options={{
          ...dashboardScreenOptions,
          title: t("header.title", "Settings"),
        }}
      />
      <SettingsProfileScreen
        name={profile?.full_name || "User"}
        email={profile?.email || session?.user?.email || "user@spendspot.app"}
        avatarUrl={profile?.avatar_url}
        preferredCurrency={profile?.preferred_currency || "IDR"}
        preferredLanguage={(profile?.preferred_language as any) || "en"}
        thresholdNotifications={settings.thresholdNotifications}
        defaultSpotRadius={settings.defaultSpotRadius}
        batterySaverGeofencing={settings.batterySaverGeofencing}
        isPro={true}
        isLoading={isUpdating}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        onLanguagePress={() => setIsLanguageDialogOpen(true)}
        onCurrencyPress={() => setIsCurrencyDialogOpen(true)}
        onSpotRadiusPress={() => setIsSpotRadiusDialogOpen(true)}
        onThresholdNotificationsChange={handleThresholdNotificationsChange}
        onBatterySaverChange={handleBatterySaverChange}
        onSignOutPress={handleSignOutPress}
      />

      {/* Language Picker Dialog */}
      <SettingsOptionsDialog<"en" | "id">
        open={isLanguageDialogOpen}
        onOpenChange={setIsLanguageDialogOpen}
        title={t("dialogs.language.title", "Select Language")}
        description={t("dialogs.language.description", "Choose your preferred display language")}
        options={languageOptions}
        selectedValue={(profile?.preferred_language as any) || "en"}
        onSelect={handleLanguageSelect}
      />

      {/* Currency Picker Dialog */}
      <SettingsOptionsDialog<"IDR" | "USD" | "SGD" | "EUR">
        open={isCurrencyDialogOpen}
        onOpenChange={setIsCurrencyDialogOpen}
        title={t("dialogs.currency.title", "Select Default Currency")}
        description={t("dialogs.currency.description", "Choose the baseline currency for transactions and charts")}
        options={currencyOptions}
        selectedValue={(profile?.preferred_currency as any) || "IDR"}
        onSelect={handleCurrencySelect}
      />

      {/* Spot Radius Picker Dialog */}
      <SettingsOptionsDialog<number>
        open={isSpotRadiusDialogOpen}
        onOpenChange={setIsSpotRadiusDialogOpen}
        title={t("dialogs.spotRadius.title", "Default Spot Radius")}
        description={t("dialogs.spotRadius.description", "Select the detection radius for transit geofences")}
        options={radiusOptions}
        selectedValue={settings.defaultSpotRadius}
        onSelect={handleSpotRadiusSelect}
      />
    </>
  );
}
