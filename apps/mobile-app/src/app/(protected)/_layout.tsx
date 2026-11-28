import { Stack } from "expo-router";
import React from "react";

import i18n from "@spendspot/core-logic/i18n";
import { UserOnlyProvider } from "@spendspot/core-logic/providers/user-only-provider";

import { screenOptions } from "../_layout";

/**
 * Route group layout for all authenticated/protected routes (Setup Wizard, Add Transaction, etc.).
 * Inherits standard screenOptions from the root layout and protects child routes via UserOnlyProvider.
 */
export default function ProtectedLayout() {
  const setupTitle = i18n.t("setup-wizard:budget.sectionTitle", "Preferences & Budget");
  const addTransactionTitle = i18n.t("add-transaction:header.title", "New Expense");

  return (
    <UserOnlyProvider>
      <Stack
        screenOptions={{
          ...screenOptions,
          headerShown: false,
        }}
      >
        <Stack.Screen
          name="setup"
          options={{
            ...screenOptions,
            headerShown: true,
            title: setupTitle,
            headerBackVisible: false,
          }}
        />
        <Stack.Screen
          name="add-transaction"
          options={{
            ...screenOptions,
            headerShown: true,
            title: addTransactionTitle,
            presentation: "modal",
            headerBackVisible: true,
          }}
        />
      </Stack>
    </UserOnlyProvider>
  );
}
