import type { RealtimeChannel } from "@supabase/supabase-js";

import type {
  MapCoordinate,
  TransitSpot,
  TransitSpotCategory,
  TransitSpotIconType,
} from "../components/geofence-map/types";
import { supabase } from "../lib/supabase";
import { formatValidationErrors } from "../lib/utils/format-errors";
import type { ExpenseCategoryType, SavedSpot } from "../types/database";
import type { ServiceResponse } from "../types/response";
import { calculateDistanceMeters } from "./dashboard-service";

/**
 * Extracts and normalizes geographic coordinates from various PostGIS/PostgREST formats:
 * - GeoJSON Point: { type: "Point", coordinates: [lng, lat] }
 * - Direct Object: { latitude: number, longitude: number }
 * - WKT string: "POINT(106.8229 -6.1925)"
 * - EWKB hex string: "0101000020E6100000..."
 */
export function parsePostGISLocation(location: any): MapCoordinate {
  const DEFAULT_COORDINATE: MapCoordinate = { latitude: -6.1925, longitude: 106.8229 };

  if (!location) {
    return DEFAULT_COORDINATE;
  }

  // 1. Direct object with latitude and longitude properties
  if (typeof location === "object") {
    if (typeof location.latitude === "number" && typeof location.longitude === "number") {
      return { latitude: location.latitude, longitude: location.longitude };
    }

    // GeoJSON Point: coordinates is [longitude, latitude]
    if (Array.isArray(location.coordinates) && location.coordinates.length >= 2) {
      const lng = Number(location.coordinates[0]);
      const lat = Number(location.coordinates[1]);
      if (!isNaN(lat) && !isNaN(lng)) {
        return { latitude: lat, longitude: lng };
      }
    }
  }

  // 2. String representation (WKT or EWKB hex or stringified JSON)
  if (typeof location === "string") {
    const trimmed = location.trim();

    // Check for JSON string
    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
      try {
        const parsed = JSON.parse(trimmed);
        return parsePostGISLocation(parsed);
      } catch {
        // Continue to WKT parsing
      }
    }

    // Check for WKT Point: POINT(lng lat) or SRID=4326;POINT(lng lat)
    const wktMatch = trimmed.match(/POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/i);
    if (wktMatch && wktMatch[1] && wktMatch[2]) {
      const lng = parseFloat(wktMatch[1]);
      const lat = parseFloat(wktMatch[2]);
      if (!isNaN(lat) && !isNaN(lng)) {
        return { latitude: lat, longitude: lng };
      }
    }

    // Check for EWKB Hex String (42+ hex chars for 2D Point)
    if (/^[0-9a-fA-F]+$/.test(trimmed) && trimmed.length >= 42) {
      try {
        const bytes = new Uint8Array(trimmed.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16)));
        const isLittleEndian = bytes[0] === 1;
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

        // Point type indicator: 4 bytes at offset 1
        const type = view.getUint32(1, isLittleEndian);
        const hasSrid = (type & 0x20000000) !== 0;
        const coordOffset = hasSrid ? 9 : 5;

        if (bytes.length >= coordOffset + 16) {
          const lng = view.getFloat64(coordOffset, isLittleEndian);
          const lat = view.getFloat64(coordOffset + 8, isLittleEndian);
          if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
            return { latitude: lat, longitude: lng };
          }
        }
      } catch {
        // Fallback below
      }
    }
  }

  return DEFAULT_COORDINATE;
}

/**
 * Formats a visit timestamp into friendly human-readable relative text.
 */
export function formatLastVisitText(isoTimestamp?: string | null): string {
  if (!isoTimestamp) return "Not visited yet";
  const date = new Date(isoTimestamp);
  if (isNaN(date.getTime())) return "Recently";

  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();

  if (isToday) {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `Last today, ${hours}:${minutes}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isYesterday) return "Yesterday";

  const diffDays = Math.max(1, Math.round((now.getTime() - date.getTime()) / 86400000));
  if (diffDays <= 7) return `${diffDays} days ago`;

  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

/**
 * Maps database category to domain visual attributes (colors, icons, labels).
 */
export function mapCategoryToTransitSpotMeta(
  category: ExpenseCategoryType,
  spotName = ""
): {
  categoryLabel: string;
  categoryType: TransitSpotCategory;
  iconType: TransitSpotIconType;
  color: string;
  fillColor: string;
} {
  const nameLower = spotName.toLowerCase();

  switch (category) {
    case "TRANSPORTATION":
      return {
        categoryLabel: "Transit",
        categoryType: "transit",
        iconType: "train",
        color: "#2563eb",
        fillColor: "rgba(37, 99, 235, 0.18)",
      };
    case "HOUSING_AND_UTILITIES":
      if (
        nameLower.includes("office") ||
        nameLower.includes("tower") ||
        nameLower.includes("work") ||
        nameLower.includes("scbd") ||
        nameLower.includes("gedung")
      ) {
        return {
          categoryLabel: "Workplace",
          categoryType: "workplace",
          iconType: "building",
          color: "#10b981",
          fillColor: "rgba(16, 185, 129, 0.18)",
        };
      }
      return {
        categoryLabel: "Home",
        categoryType: "home",
        iconType: "home",
        color: "#8b5cf6",
        fillColor: "rgba(139, 92, 246, 0.18)",
      };
    case "FOOD_AND_BEVERAGE":
      return {
        categoryLabel: "Food & Beverage",
        categoryType: "foodAndBeverage",
        iconType: "coffee",
        color: "#f59e0b",
        fillColor: "rgba(245, 158, 11, 0.18)",
      };
    case "SHOPPING":
      return {
        categoryLabel: "Shopping",
        categoryType: "shopping",
        iconType: "shopping",
        color: "#10b981",
        fillColor: "rgba(16, 185, 129, 0.18)",
      };
    case "ENTERTAINMENT":
      return {
        categoryLabel: "Entertainment",
        categoryType: "entertainment",
        iconType: "entertainment",
        color: "#ec4899",
        fillColor: "rgba(236, 72, 153, 0.18)",
      };
    case "HEALTHCARE":
      return {
        categoryLabel: "Healthcare",
        categoryType: "healthcare",
        iconType: "custom",
        color: "#ef4444",
        fillColor: "rgba(239, 68, 68, 0.18)",
      };
    case "EDUCATION":
      return {
        categoryLabel: "Education",
        categoryType: "education",
        iconType: "custom",
        color: "#3b82f6",
        fillColor: "rgba(59, 130, 246, 0.18)",
      };
    case "FINANCIAL":
      return {
        categoryLabel: "Financial",
        categoryType: "financial",
        iconType: "custom",
        color: "#6366f1",
        fillColor: "rgba(99, 102, 241, 0.18)",
      };
    case "OTHER":
    default:
      return {
        categoryLabel: "Other",
        categoryType: "other",
        iconType: "custom",
        color: "#64748b",
        fillColor: "rgba(100, 116, 139, 0.18)",
      };
  }
}

/**
 * Transforms a Supabase `saved_spots` database record into a UI-ready `TransitSpot`.
 */
export function mapSavedSpotToTransitSpot(spot: SavedSpot, activeSpotId?: string): TransitSpot {
  const meta = mapCategoryToTransitSpotMeta(spot.category, spot.spot_name);
  const coordinate = parsePostGISLocation(spot.location);

  const defaultPayment = spot.default_payment_provider
    ? `${spot.default_payment_method} (${spot.default_payment_provider})`
    : spot.default_payment_method === "QRIS"
      ? "QRIS Auto"
      : spot.default_payment_method || "QRIS";

  return {
    id: spot.id,
    name: spot.spot_name,
    category: meta.categoryType,
    categoryLabel: meta.categoryLabel,
    defaultPayment,
    radiusMeters: spot.radius_meters || 75,
    visitedCount: spot.visit_count || 1,
    lastVisitText: formatLastVisitText(spot.last_visited_at),
    isActive: spot.id === activeSpotId,
    coordinate,
    color: meta.color,
    fillColor: meta.fillColor,
    iconType: meta.iconType,
  };
}

/**
 * Loads all saved transit spots for the authenticated user from Supabase.
 */
export async function getSavedTransitSpots(
  userId: string,
  userCoords?: MapCoordinate | null
): Promise<ServiceResponse<TransitSpot[]>> {
  try {
    if (!userId) {
      return {
        success: false,
        message: "User ID is required to fetch transit spots.",
        data: [],
      };
    }

    const { data: rawSpots, error } = await supabase
      .from("saved_spots")
      .select("*")
      .eq("user_id", userId)
      .is("deleted_at", null)
      .order("visit_count", { ascending: false });

    if (error) {
      return formatValidationErrors(error, "Failed to load saved transit spots.");
    }

    const savedSpots = (rawSpots as SavedSpot[]) || [];

    // Find the closest or active spot if user coordinates are available
    let activeSpotId: string | undefined;
    if (userCoords && typeof userCoords.latitude === "number" && typeof userCoords.longitude === "number") {
      let minDistance = Infinity;

      for (const s of savedSpots) {
        const coord = parsePostGISLocation(s.location);
        const dist = calculateDistanceMeters(
          userCoords.latitude,
          userCoords.longitude,
          coord.latitude,
          coord.longitude
        );

        if (dist < minDistance) {
          minDistance = dist;
          activeSpotId = s.id;
        }
      }
    } else if (savedSpots.length > 0) {
      activeSpotId = savedSpots[0].id;
    }

    const transitSpots: TransitSpot[] = savedSpots.map((s) => mapSavedSpotToTransitSpot(s, activeSpotId));

    return {
      success: true,
      message: "Saved transit spots loaded successfully.",
      data: transitSpots,
    };
  } catch (err) {
    return formatValidationErrors(err, "An unexpected error occurred while fetching transit spots.");
  }
}

/**
 * Real-time listener for saved spots changes in Supabase.
 */
export function subscribeToSavedSpotsUpdates(userId: string, onUpdate: () => void): () => void {
  if (!userId) return () => {};

  const channel: RealtimeChannel = supabase
    .channel(`spots_changes_${userId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "saved_spots",
        filter: `user_id=eq.${userId}`,
      },
      () => {
        onUpdate();
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
