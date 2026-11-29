import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import enUSAddTransaction from "./en-US/add-transaction.json";
import enUSAnalyticsTrends from "./en-US/analytics-trends.json";
import enUSAuth from "./en-US/auth.json";
import enUSCommon from "./en-US/common.json";
import enUSGeofenceMap from "./en-US/geofence-map.json";
import enUSHomeDashboard from "./en-US/home-dashboard.json";
import enUSOnboarding from "./en-US/onboarding.json";
import enUSSettingsProfile from "./en-US/settings-profile.json";
import enUSSetupWizard from "./en-US/setup-wizard.json";
import idIDAddTransaction from "./id-ID/add-transaction.json";
import idIDAnalyticsTrends from "./id-ID/analytics-trends.json";
import idIDAuth from "./id-ID/auth.json";
import idIDCommon from "./id-ID/common.json";
import idIDGeofenceMap from "./id-ID/geofence-map.json";
import idIDHomeDashboard from "./id-ID/home-dashboard.json";
import idIDOnboarding from "./id-ID/onboarding.json";
import idIDSettingsProfile from "./id-ID/settings-profile.json";
import idIDSetupWizard from "./id-ID/setup-wizard.json";

/**
 * BCP 47 locale code identifiers supported by the SpendSpot platform. Restricts
 * supported application languages to English and Indonesian.
 */
export type SupportedLocale = "en-US" | "id-ID";

/**
 * Default locale identifier applied when no user preference is configured.
 * Establishes Bahasa Indonesia as primary target regional setting.
 */
export const DEFAULT_LOCALE: SupportedLocale = "en-US";

/**
 * Secondary fallback locale applied when missing translations occur. Guarantees
 * content availability by reverting missing keys to US English.
 */
export const FALLBACK_LOCALE: SupportedLocale = "en-US";

/**
 * Static i18next translation resource catalog grouped by locale and namespace.
 * Aggregates localized authentication, onboarding, and common interface messaging.
 */
export const resources = {
  "en-US": {
    common: enUSCommon,
    auth: enUSAuth,
    onboarding: enUSOnboarding,
    "setup-wizard": enUSSetupWizard,
    "home-dashboard": enUSHomeDashboard,
    "geofence-map": enUSGeofenceMap,
    "add-transaction": enUSAddTransaction,
    "analytics-trends": enUSAnalyticsTrends,
    "settings-profile": enUSSettingsProfile,
  },
  "id-ID": {
    common: idIDCommon,
    auth: idIDAuth,
    onboarding: idIDOnboarding,
    "setup-wizard": idIDSetupWizard,
    "home-dashboard": idIDHomeDashboard,
    "geofence-map": idIDGeofenceMap,
    "add-transaction": idIDAddTransaction,
    "analytics-trends": idIDAnalyticsTrends,
    "settings-profile": idIDSettingsProfile,
  },
} as const satisfies Record<SupportedLocale, Record<string, unknown>>;

/**
 * Default translation namespace accessed during standard lookup calls. Targets
 * shared common interface strings when explicit scope is omitted.
 */
export const defaultNS = "common" as const;

/**
 * Bootstraps the i18next localization engine with React framework bindings.
 * Initializes language detection, fallback chains, and default namespaces.
 */
export function initializeI18n(locale: SupportedLocale = DEFAULT_LOCALE) {
  i18n.use(initReactI18next).init({
    lng: locale,
    fallbackLng: FALLBACK_LOCALE,
    defaultNS,
    ns: Object.keys(resources[DEFAULT_LOCALE]),
    resources,
    interpolation: {
      // React already escapes output, no need for i18next double-escaping.
      escapeValue: false,
    },
  });

  return i18n;
}

export default i18n;
