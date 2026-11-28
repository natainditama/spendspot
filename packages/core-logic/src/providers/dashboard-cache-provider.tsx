import * as Location from "expo-location";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { AnalyticsPeriod, AnalyticsTrendsData } from "../components/analytics-trends/types";
import type { TransitSpot } from "../components/geofence-map/types";
import type { HomeDashboardSummary } from "../components/home-dashboard/types";
import { getAnalyticsTrendsData } from "../services/analytics-service";
import {
  calculateDistanceMeters,
  getDashboardSummary,
  subscribeToDashboardUpdates,
  type Coordinates,
} from "../services/dashboard-service";
import { getSavedTransitSpots, subscribeToSavedSpotsUpdates } from "../services/spots-service";
import { useAuthSession } from "./auth-session-provider";

export interface DashboardCacheContextValue {
  summary: HomeDashboardSummary | null;
  isSummaryLoading: boolean;
  spots: TransitSpot[];
  isSpotsLoading: boolean;
  analytics: AnalyticsTrendsData | null;
  getAnalytics: (period: AnalyticsPeriod) => AnalyticsTrendsData | null;
  isAnalyticsLoading: boolean;
  userCoordinates: Coordinates | null;
  isRefreshing: boolean;
  refreshDashboard: (showRefreshing?: boolean) => Promise<void>;
  refreshSpots: (showRefreshing?: boolean) => Promise<void>;
  refreshAnalytics: (period?: AnalyticsPeriod, showRefreshing?: boolean) => Promise<void>;
  refreshAll: (showRefreshing?: boolean) => Promise<void>;
  fetchAnalyticsForPeriod: (period: AnalyticsPeriod) => Promise<void>;
}

export interface DashboardCacheProviderProps {
  children: ReactNode;
}

interface MemoryCacheState {
  summary: HomeDashboardSummary | null;
  spots: TransitSpot[];
  analyticsMap: Partial<Record<AnalyticsPeriod, AnalyticsTrendsData>>;
  coordinates: Coordinates | null;
  userId: string | null;
  lastFetchedAt: number;
}

// Module-level in-memory cache for instant zero-delay tab switching and hydration
const memoryCache: MemoryCacheState = {
  summary: null,
  spots: [],
  analyticsMap: {},
  coordinates: null,
  userId: null,
  lastFetchedAt: 0,
};

function resetMemoryCache(newUserId: string) {
  memoryCache.summary = null;
  memoryCache.spots = [];
  memoryCache.analyticsMap = {};
  memoryCache.coordinates = null;
  memoryCache.userId = newUserId;
  memoryCache.lastFetchedAt = 0;
}

function syncMemoryCacheUser(userId: string) {
  if (memoryCache.userId && memoryCache.userId !== userId) {
    resetMemoryCache(userId);
  } else if (!memoryCache.userId && userId) {
    memoryCache.userId = userId;
  }
}

const DashboardCacheContext = createContext<DashboardCacheContextValue | null>(null);

/**
 * Global Dashboard Cache Provider (Screen 04, 05, 07).
 * Pre-fetches and maintains real-time server-side data across Home, Spots & Map,
 * and Analytics Trends to eliminate screen loading delays and spinners.
 */
export function DashboardCacheProvider({ children }: DashboardCacheProviderProps) {
  const { session, profile } = useAuthSession();
  const userId = session?.user?.id || profile?.user_id || "";
  const preferredCurrency = profile?.preferred_currency || "IDR";

  const isMatchingUser = memoryCache.userId === userId;
  const initialSummary = isMatchingUser ? memoryCache.summary : null;
  const initialSpots = isMatchingUser ? memoryCache.spots : [];
  const initialAnalyticsMap = isMatchingUser ? memoryCache.analyticsMap : {};
  const initialCoordinates = isMatchingUser ? memoryCache.coordinates : null;

  const [summary, setSummary] = useState<HomeDashboardSummary | null>(initialSummary);
  const [isSummaryLoading, setIsSummaryLoading] = useState<boolean>(!initialSummary);

  const [spots, setSpots] = useState<TransitSpot[]>(initialSpots);
  const [isSpotsLoading, setIsSpotsLoading] = useState<boolean>(initialSpots.length === 0);

  const [analyticsMap, setAnalyticsMap] =
    useState<Partial<Record<AnalyticsPeriod, AnalyticsTrendsData>>>(initialAnalyticsMap);
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState<boolean>(!initialAnalyticsMap.WEEK);

  const [userCoordinates, setUserCoordinates] = useState<Coordinates | null>(initialCoordinates);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const isFetchingSummaryRef = useRef(false);
  const isFetchingSpotsRef = useRef(false);

  useEffect(() => {
    syncMemoryCacheUser(userId);
  }, [userId]);

  // Non-blocking location resolver: attempts fast cached location first
  const resolveCoordinates = useCallback(async (): Promise<Coordinates | null> => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== "granted") {
        return null;
      }

      // 1. Instant check from OS cache (0ms)
      const lastKnown = await Location.getLastKnownPositionAsync();
      if (lastKnown?.coords) {
        const coords: Coordinates = {
          latitude: lastKnown.coords.latitude,
          longitude: lastKnown.coords.longitude,
        };
        memoryCache.coordinates = coords;
        setUserCoordinates(coords);
        return coords;
      }

      // 2. Fresh GPS position if no cached fix exists
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      if (position?.coords) {
        const coords: Coordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        memoryCache.coordinates = coords;
        setUserCoordinates(coords);
        return coords;
      }

      return null;
    } catch {
      return null;
    }
  }, []);

  // Fetch dashboard summary
  const fetchSummary = useCallback(
    async (coords?: Coordinates | null) => {
      if (!userId || isFetchingSummaryRef.current) return;
      isFetchingSummaryRef.current = true;

      try {
        const activeCoords = coords ?? memoryCache.coordinates;
        const res = await getDashboardSummary(userId, activeCoords);
        if (res.success && res.data) {
          memoryCache.summary = res.data;
          setSummary(res.data);
        }
      } catch (err) {
        console.warn("[SpendSpot Cache] Failed to load dashboard summary:", err);
      } finally {
        setIsSummaryLoading(false);
        isFetchingSummaryRef.current = false;
      }
    },
    [userId]
  );

  // Fetch saved transit spots
  const fetchSpots = useCallback(
    async (coords?: Coordinates | null) => {
      if (!userId || isFetchingSpotsRef.current) return;
      isFetchingSpotsRef.current = true;

      try {
        const activeCoords = coords ?? memoryCache.coordinates;
        const res = await getSavedTransitSpots(userId, activeCoords);
        if (res.success && res.data) {
          memoryCache.spots = res.data;
          setSpots(res.data);
        }
      } catch (err) {
        console.warn("[SpendSpot Cache] Failed to load saved transit spots:", err);
      } finally {
        setIsSpotsLoading(false);
        isFetchingSpotsRef.current = false;
      }
    },
    [userId]
  );

  // Fetch analytics for a given period
  const fetchAnalyticsForPeriod = useCallback(
    async (period: AnalyticsPeriod = "WEEK") => {
      if (!userId) return;

      try {
        const res = await getAnalyticsTrendsData({
          userId,
          period,
          currency: preferredCurrency as any,
        });

        if (res.success && res.data) {
          memoryCache.analyticsMap[period] = res.data;
          setAnalyticsMap((prev) => ({
            ...prev,
            [period]: res.data,
          }));
        }
      } catch (err) {
        console.warn(`[SpendSpot Cache] Failed to load analytics for ${period}:`, err);
      } finally {
        setIsAnalyticsLoading(false);
      }
    },
    [userId, preferredCurrency]
  );

  // Initial parallel prefetch across all 3 dashboard services
  useEffect(() => {
    if (!userId) return;

    let isMounted = true;

    const executeInitialPrefetch = async () => {
      // 1. Kick off server data queries immediately without awaiting GPS hardware
      const initialCoords = memoryCache.coordinates;

      void Promise.all([fetchSummary(initialCoords), fetchSpots(initialCoords), fetchAnalyticsForPeriod("WEEK")]);

      // 2. Resolve GPS in parallel in the background
      const freshCoords = await resolveCoordinates();
      if (!isMounted || !freshCoords) return;

      // If coordinates shifted significantly, silently re-evaluate nearest geofence distance
      const prevCoords = initialCoords;
      const movedMeters = prevCoords
        ? calculateDistanceMeters(
            prevCoords.latitude,
            prevCoords.longitude,
            freshCoords.latitude,
            freshCoords.longitude
          )
        : Infinity;

      if (movedMeters > 50) {
        void Promise.all([fetchSummary(freshCoords), fetchSpots(freshCoords)]);
      }
    };

    void executeInitialPrefetch();

    return () => {
      isMounted = false;
    };
  }, [userId, fetchSummary, fetchSpots, fetchAnalyticsForPeriod, resolveCoordinates]);

  // Live real-time Supabase subscriptions to auto-revalidate cache in background
  useEffect(() => {
    if (!userId) return;

    const unsubDashboard = subscribeToDashboardUpdates(userId, () => {
      console.log("[SpendSpot Cache] Real-time transaction change. Revalidating summary & analytics...");
      void fetchSummary();
      void fetchAnalyticsForPeriod("WEEK");
    });

    const unsubSpots = subscribeToSavedSpotsUpdates(userId, () => {
      console.log("[SpendSpot Cache] Real-time spots change. Revalidating spots & summary...");
      void fetchSpots();
      void fetchSummary();
    });

    return () => {
      unsubDashboard();
      unsubSpots();
    };
  }, [userId, fetchSummary, fetchSpots, fetchAnalyticsForPeriod]);

  // Manual refresh helpers with optional pull-to-refresh spinner control
  const refreshDashboard = useCallback(
    async (showRefreshing = false) => {
      if (showRefreshing) setIsRefreshing(true);
      await fetchSummary();
      if (showRefreshing) setIsRefreshing(false);
    },
    [fetchSummary]
  );

  const refreshSpots = useCallback(
    async (showRefreshing = false) => {
      if (showRefreshing) setIsRefreshing(true);
      await fetchSpots();
      if (showRefreshing) setIsRefreshing(false);
    },
    [fetchSpots]
  );

  const refreshAnalytics = useCallback(
    async (period: AnalyticsPeriod = "WEEK", showRefreshing = false) => {
      if (showRefreshing) setIsRefreshing(true);
      await fetchAnalyticsForPeriod(period);
      if (showRefreshing) setIsRefreshing(false);
    },
    [fetchAnalyticsForPeriod]
  );

  const refreshAll = useCallback(
    async (showRefreshing = false) => {
      if (showRefreshing) setIsRefreshing(true);
      await Promise.all([fetchSummary(), fetchSpots(), fetchAnalyticsForPeriod("WEEK")]);
      if (showRefreshing) setIsRefreshing(false);
    },
    [fetchSummary, fetchSpots, fetchAnalyticsForPeriod]
  );

  const getAnalytics = useCallback(
    (period: AnalyticsPeriod): AnalyticsTrendsData | null => {
      return analyticsMap[period] ?? memoryCache.analyticsMap[period] ?? null;
    },
    [analyticsMap]
  );

  const contextValue = useMemo<DashboardCacheContextValue>(
    () => ({
      summary,
      isSummaryLoading,
      spots,
      isSpotsLoading,
      analytics: analyticsMap.WEEK ?? null,
      getAnalytics,
      isAnalyticsLoading,
      userCoordinates,
      isRefreshing,
      refreshDashboard,
      refreshSpots,
      refreshAnalytics,
      refreshAll,
      fetchAnalyticsForPeriod,
    }),
    [
      summary,
      isSummaryLoading,
      spots,
      isSpotsLoading,
      analyticsMap,
      getAnalytics,
      isAnalyticsLoading,
      userCoordinates,
      isRefreshing,
      refreshDashboard,
      refreshSpots,
      refreshAnalytics,
      refreshAll,
      fetchAnalyticsForPeriod,
    ]
  );

  return <DashboardCacheContext.Provider value={contextValue}>{children}</DashboardCacheContext.Provider>;
}

/**
 * Custom hook to consume the shared Dashboard Cache.
 * Provides instant data access and background revalidation across all dashboard tabs.
 */
export function useDashboardCache(): DashboardCacheContextValue {
  const context = useContext(DashboardCacheContext);
  if (!context) {
    throw new Error("useDashboardCache must be used within a DashboardCacheProvider");
  }
  return context;
}
