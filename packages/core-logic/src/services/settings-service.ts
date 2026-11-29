import AsyncStorage from "@react-native-async-storage/async-storage";

import i18n from "../i18n";
import { supabase } from "../lib/supabase";
import { formatValidationErrors } from "../lib/utils/format-errors";
import type { UserProfile } from "../types/database";
import type { ServiceResponse } from "../types/response";

export interface StoredAppSettings {
  thresholdNotifications: boolean;
  defaultSpotRadius: number;
  batterySaverGeofencing: boolean;
}

export const DEFAULT_APP_SETTINGS: StoredAppSettings = {
  thresholdNotifications: true,
  defaultSpotRadius: 75,
  batterySaverGeofencing: true,
};

const STORAGE_KEY_SETTINGS = "@spendspot/app_settings";

/**
 * Loads persisted local app preferences (notifications, geofence radius, battery saver).
 */
export async function getStoredAppSettings(): Promise<StoredAppSettings> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) return DEFAULT_APP_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_APP_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

/**
 * Saves local app preferences to AsyncStorage.
 */
export async function saveStoredAppSettings(settings: Partial<StoredAppSettings>): Promise<StoredAppSettings> {
  try {
    const current = await getStoredAppSettings();
    const updated = { ...current, ...settings };
    await AsyncStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn("[SpendSpot Settings] Failed to save app settings to storage:", err);
    return DEFAULT_APP_SETTINGS;
  }
}

/**
 * Updates user profile attributes in the Supabase public.users table.
 * Automatically synchronizes i18next language runtime if preferred_language is updated.
 */
export async function updateUserProfile(
  userId: string,
  updates: Partial<
    Pick<UserProfile, "full_name" | "preferred_currency" | "preferred_language" | "daily_limit" | "avatar_url">
  >
): Promise<ServiceResponse<UserProfile>> {
  try {
    if (!userId) {
      return {
        success: false,
        message: "User ID is required to update profile.",
        errors: { userId: "Missing user identifier." },
      };
    }

    const { data, error } = await supabase
      .from("users")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      return formatValidationErrors(error, "Failed to update profile in database.");
    }

    if (!data) {
      return {
        success: false,
        message: "Profile was not returned after update.",
        errors: { profile: "No record returned." },
      };
    }

    // Synchronize i18n if language changed
    if (updates.preferred_language) {
      const targetLocale = updates.preferred_language === "id" ? "id-ID" : "en-US";
      void i18n.changeLanguage(targetLocale);
    }

    return {
      success: true,
      message: "Profile updated successfully.",
      data: data as UserProfile,
    };
  } catch (err) {
    return formatValidationErrors(err, "An unexpected error occurred while updating profile.");
  }
}
