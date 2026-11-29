import { useRouter } from "expo-router";
import React, { useEffect, type ReactNode } from "react";

import { getIsRecoveryFlow } from "../services/auth-service";
import { useAuthSession } from "./auth-session-provider";

export interface GuestOnlyProviderProps {
  children: ReactNode;
  redirectTo?: string;
}

/**
 * Route protection provider that restricts access to guest (unauthenticated) users only.
 * If the user is authenticated, they are automatically redirected to the dashboard (or setup wizard if incomplete).
 * Suppressed when a password recovery flow is active.
 */
export function GuestOnlyProvider({ children, redirectTo }: GuestOnlyProviderProps) {
  const { isAuthenticated, isLoading, isRecoveryMode, isSetupCompleted } = useAuthSession();
  const router = useRouter();
  const isRecovery = isRecoveryMode || getIsRecoveryFlow();

  useEffect(() => {
    if (!isLoading && isAuthenticated && !isRecovery) {
      const destination = redirectTo ?? (isSetupCompleted ? "/(dashboard)" : "/setup");
      router.replace(destination as never);
    }
  }, [isAuthenticated, isLoading, isRecovery, isSetupCompleted, redirectTo, router]);

  if (!isLoading && isAuthenticated && !isRecovery) {
    return null;
  }

  return <>{children}</>;
}
