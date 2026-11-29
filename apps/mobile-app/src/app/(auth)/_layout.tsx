import { Stack } from "expo-router";
import React from "react";

import { GuestOnlyProvider } from "@spendspot/core-logic/providers/guest-only-provider";

import { screenOptions } from "../_layout";

/**
 * Authentication route group layout configuring seamless Stack navigation
 * for onboarding, login, registration, password recovery, and auth callbacks.
 * Protected by GuestOnlyProvider (with recovery flow bypass).
 */
export default function AuthLayout() {
  return (
    <GuestOnlyProvider>
      <Stack
        screenOptions={{
          ...screenOptions,
          headerShown: false,
        }}
      >
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: "Log In" }} />
        <Stack.Screen name="register" options={{ title: "Create Account" }} />
        <Stack.Screen name="reset-password" options={{ title: "Reset Password" }} />
        <Stack.Screen name="callback" options={{ headerShown: false }} />
      </Stack>
    </GuestOnlyProvider>
  );
}
