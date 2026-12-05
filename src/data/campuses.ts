import type { Campus, CampusId } from "@/types";

/**
 * CUNY campuses AX1S covers today. Coordinates are the main academic building
 * of each campus, in [lng, lat] order for MapLibre.
 */
export const CAMPUSES: Campus[] = [
  {
    id: "bmcc",
    name: "Borough of Manhattan Community College",
    shortName: "BMCC",
    borough: "Manhattan",
    neighborhood: "Tribeca",
    coordinates: [-74.0118, 40.717],
    aliases: ["bmcc", "borough of manhattan", "manhattan community", "tribeca campus"],
  },
  {
    id: "lehman",
    name: "Lehman College",
    shortName: "Lehman",
    borough: "Bronx",
    neighborhood: "Bedford Park",
    coordinates: [-73.8946, 40.8731],
    aliases: ["lehman", "lehman college", "bedford park campus"],
  },
  {
    id: "brooklyn-college",
    name: "Brooklyn College",
    shortName: "Brooklyn College",
    borough: "Brooklyn",
    neighborhood: "Midwood",
    coordinates: [-73.9524, 40.6315],
    aliases: ["brooklyn college", "midwood campus", "bc"],
  },
  {
    id: "hunter",
    name: "Hunter College",
    shortName: "Hunter",
    borough: "Manhattan",
    neighborhood: "Upper East Side",
    coordinates: [-73.9647, 40.7685],
    aliases: ["hunter", "hunter college"],
  },
  {
    id: "ccny",
    name: "The City College of New York",
    shortName: "CCNY",
    borough: "Manhattan",
    neighborhood: "Hamilton Heights",
    coordinates: [-73.9498, 40.8199],
    aliases: ["ccny", "city college", "city college of new york", "harlem campus"],
  },
  {
    id: "city-tech",
    name: "New York City College of Technology",
    shortName: "City Tech",
    borough: "Brooklyn",
    neighborhood: "Downtown Brooklyn",
    coordinates: [-73.9873, 40.6956],
    aliases: ["city tech", "citytech", "city college of technology", "nyc college of technology"],
  },
  {
    id: "queens-college",
    name: "Queens College",
    shortName: "Queens College",
    borough: "Queens",
    neighborhood: "Flushing",
    coordinates: [-73.8168, 40.7362],
    aliases: ["queens college", "qc", "flushing campus"],
  },
  {
    id: "john-jay",
    name: "John Jay College of Criminal Justice",
    shortName: "John Jay",
    borough: "Manhattan",
    neighborhood: "Hell's Kitchen",
    coordinates: [-73.9896, 40.7703],
    aliases: ["john jay", "john jay college", "criminal justice"],
  },
];

const CAMPUS_INDEX = new Map<CampusId, Campus>(CAMPUSES.map((c) => [c.id, c]));

export function getCampus(id: CampusId | null | undefined): Campus | null {
  if (!id) return null;
  return CAMPUS_INDEX.get(id) ?? null;
}

/** Fallback view when no campus is selected: all five boroughs in frame. */
export const NYC_CENTER: readonly [number, number] = [-73.955, 40.735];
export const NYC_DEFAULT_ZOOM = 10.6;
