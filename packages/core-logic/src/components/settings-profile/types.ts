import type { ReactNode } from "react";

export type SettingItemType = "navigation" | "toggle" | "action";

export interface SettingsSectionItemProps {
  icon: ReactNode;
  iconBgColor?: string;
  title: string;
  subtitle?: string;
  value?: string;
  type?: SettingItemType;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  onPress?: () => void;
  isDestructive?: boolean;
  disabled?: boolean;
  testID?: string;
}

export interface SettingsProfileCardProps {
  name: string;
  email: string;
  avatarUrl?: string | null;
  badgeLabel?: string;
  onPress?: () => void;
  testID?: string;
}

export interface OptionDialogItem<T = string> {
  value: T;
  label: string;
  description?: string;
  badge?: string;
}

export interface SettingsOptionsDialogProps<T = string> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  options: OptionDialogItem<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
}

export interface SettingsProfileScreenProps {
  name?: string;
  email?: string;
  avatarUrl?: string | null;
  preferredCurrency?: string;
  preferredLanguage?: "en" | "id";
  thresholdNotifications?: boolean;
  defaultSpotRadius?: number;
  batterySaverGeofencing?: boolean;
  isPro?: boolean;
  isLoading?: boolean;
  isRefreshing?: boolean;
  onRefresh?: () => void;
  onCurrencyPress?: () => void;
  onLanguagePress?: () => void;
  onSpotRadiusPress?: () => void;
  onThresholdNotificationsChange?: (enabled: boolean) => void;
  onBatterySaverChange?: (enabled: boolean) => void;
  onSignOutPress?: () => void;
  testID?: string;
}
