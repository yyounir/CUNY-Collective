import type { Coordinates, TransitInfo } from "@/types";

const EARTH_RADIUS_MILES = 3958.8;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Great-circle distance in miles between two [lng, lat] points. */
export function distanceInMiles(a: Coordinates, b: Coordinates): number {
  const [lngA, latA] = a;
  const [lngB, latB] = b;

  const dLat = toRadians(latB - latA);
  const dLng = toRadians(lngB - lngA);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(latA)) * Math.cos(toRadians(latB)) * Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(h));
}

/**
 * Rough door-to-door commute estimate, in minutes.
 *
 * This is an estimate and the UI labels it as one. Real transit routing needs
 * GTFS data; until the backend provides it we model: walk to the station, a
 * ride at roughly 3.4 minutes per straight-line mile (NYC subway average once
 * stops are counted), plus a fixed allowance for waiting and the walk at the
 * far end. Anything under half a mile is treated as a walk.
 */
export function estimateCommuteMinutes(
  distanceMiles: number,
  transit: TransitInfo,
): number {
  const WALKING_MINUTES_PER_MILE = 19;
  const RIDE_MINUTES_PER_MILE = 3.4;
  const WAIT_AND_EXIT_ALLOWANCE = 7;

  if (distanceMiles <= 0.5) {
    return Math.max(2, Math.round(distanceMiles * WALKING_MINUTES_PER_MILE));
  }

  return Math.round(
    transit.walkMinutes + distanceMiles * RIDE_MINUTES_PER_MILE + WAIT_AND_EXIT_ALLOWANCE,
  );
}

/** Bounding box over a set of points, padded so markers are not clipped. */
export function boundsOf(points: Coordinates[]): [[number, number], [number, number]] | null {
  if (points.length === 0) return null;

  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;

  for (const [lng, lat] of points) {
    minLng = Math.min(minLng, lng);
    minLat = Math.min(minLat, lat);
    maxLng = Math.max(maxLng, lng);
    maxLat = Math.max(maxLat, lat);
  }

  // A single point has zero extent; give it a small window so fitBounds
  // does not zoom to maximum.
  if (minLng === maxLng && minLat === maxLat) {
    const pad = 0.012;
    return [
      [minLng - pad, minLat - pad],
      [maxLng + pad, maxLat + pad],
    ];
  }

  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ];
}
