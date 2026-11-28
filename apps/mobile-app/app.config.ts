import type { ConfigContext, ExpoConfig } from "expo/config";

/**
 * Generates dynamic Expo application configuration for SpendSpot mobile app.
 * Configures platform identifiers, themes, asset paths, and compiler flags.
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "Spend Spot",
  slug: "spendspot",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "spendspot",
  userInterfaceStyle: "automatic",
  ios: {
    icon: "./assets/images/icon.png",
    bundleIdentifier: "com.natatama.spendspot",
  },
  android: {
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    package: "com.natatama.spendspot",
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    "expo-image",
    "expo-router",
    "expo-status-bar",
    "expo-web-browser",
    [
      "expo-splash-screen",
      {
        backgroundColor: "#208AEF",
        image: "./assets/images/splash-icon.png",
        imageWidth: 76,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
    // Enables accurate module resolution in Bun monorepos (SDK 55+).
    // This resolves false-positive "duplicate dependencies" warnings from
    // expo-doctor caused by Bun's content-addressable symlink architecture.
    autolinkingModuleResolution: true,
  },
});
