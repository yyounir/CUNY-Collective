import { CAMPUSES, getCampus } from "@/data/campuses";
import type { CampusId, RoomTypeFilter } from "@/types";
import type {
  ParseQueryRequest,
  ParseQueryResponse,
  ParsedFilters,
  UnsupportedLocation,
} from "@/types/api";
import { formatMoney } from "./format";
import { ROOM_TYPE_FILTER_LABELS } from "./format";

/**
 * Deterministic natural-language filter extraction.
 *
 * This is the reference implementation of `POST /api/parse-query`. It runs in
 * two places on purpose:
 *
 *   - server-side, inside the route handler, where a real deployment would
 *     instead hand the text to an LLM and validate the result against
 *     `ParsedFilters`;
 *   - client-side, as the offline fallback in `services/searchApi.ts`, so the
 *     search bar keeps working with the network off or the backend down.
 *
 * Keeping it pure and dependency-free is what makes that possible.
 */

/* ------------------------------------------------------------------ */
/* Places AX1S does not cover yet                                      */
/* ------------------------------------------------------------------ */

interface UnsupportedEntry {
  /** Lowercase patterns matched as whole words against the query. */
  patterns: string[];
  label: string;
  suggestedCampusIds: CampusId[];
}

const MANHATTAN_SUGGESTIONS: CampusId[] = ["bmcc", "hunter", "ccny"];
const ALL_BOROUGH_SUGGESTIONS: CampusId[] = ["bmcc", "brooklyn-college", "lehman"];

const UNSUPPORTED_PLACES: UnsupportedEntry[] = [
  { patterns: ["ucla", "usc", "los angeles", "la county"], label: "Los Angeles, CA", suggestedCampusIds: MANHATTAN_SUGGESTIONS },
  { patterns: ["berkeley", "stanford", "san francisco", "bay area", "sf state"], label: "the San Francisco Bay Area", suggestedCampusIds: MANHATTAN_SUGGESTIONS },
  { patterns: ["boston", "harvard", "mit", "northeastern", "bu campus"], label: "Boston, MA", suggestedCampusIds: ALL_BOROUGH_SUGGESTIONS },
  { patterns: ["chicago", "northwestern", "uchicago"], label: "Chicago, IL", suggestedCampusIds: ALL_BOROUGH_SUGGESTIONS },
  { patterns: ["philadelphia", "philly", "temple university", "upenn", "drexel"], label: "Philadelphia, PA", suggestedCampusIds: ALL_BOROUGH_SUGGESTIONS },
  { patterns: ["newark", "rutgers", "new jersey", "jersey city", "hoboken", "nj"], label: "New Jersey", suggestedCampusIds: ALL_BOROUGH_SUGGESTIONS },
  { patterns: ["yonkers", "westchester", "new rochelle", "mount vernon"], label: "Westchester County, NY", suggestedCampusIds: ["lehman", "ccny", "hunter"] },
  { patterns: ["long island", "stony brook", "hofstra", "nassau county", "suffolk county"], label: "Long Island, NY", suggestedCampusIds: ["queens-college", "brooklyn-college"] },
  { patterns: ["suny", "albany", "buffalo", "binghamton", "syracuse", "rochester"], label: "upstate New York", suggestedCampusIds: ALL_BOROUGH_SUGGESTIONS },
  { patterns: ["miami", "florida", "fiu", "orlando"], label: "Florida", suggestedCampusIds: ALL_BOROUGH_SUGGESTIONS },
  { patterns: ["austin", "houston", "dallas", "texas", "ut austin"], label: "Texas", suggestedCampusIds: ALL_BOROUGH_SUGGESTIONS },
  { patterns: ["seattle", "portland", "uw campus"], label: "the Pacific Northwest", suggestedCampusIds: ALL_BOROUGH_SUGGESTIONS },
  { patterns: ["atlanta", "georgia tech", "emory"], label: "Atlanta, GA", suggestedCampusIds: ALL_BOROUGH_SUGGESTIONS },
  { patterns: ["washington dc", "georgetown", "howard university", "d.c."], label: "Washington, DC", suggestedCampusIds: ALL_BOROUGH_SUGGESTIONS },
  { patterns: ["toronto", "montreal", "vancouver"], label: "Canada", suggestedCampusIds: ALL_BOROUGH_SUGGESTIONS },
  { patterns: ["london", "paris", "berlin", "dublin"], label: "Europe", suggestedCampusIds: ALL_BOROUGH_SUGGESTIONS },
];

/** Word-boundary match that tolerates the punctuation students actually type. */
function mentions(haystack: string, needle: string): boolean {
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(haystack);
}

function detectUnsupportedLocation(query: string): UnsupportedLocation | null {
  for (const entry of UNSUPPORTED_PLACES) {
    const hit = entry.patterns.find((pattern) => mentions(query, pattern));
    if (hit) {
      return { term: hit, label: entry.label, suggestedCampusIds: entry.suggestedCampusIds };
    }
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Field extraction                                                    */
/* ------------------------------------------------------------------ */

function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/[,$\s]/g, "").toLowerCase();

  // "1.2k" / "1200" / "900"
  const kMatch = /^(\d+(?:\.\d+)?)k$/.exec(cleaned);
  if (kMatch) return Math.round(Number(kMatch[1]) * 1000);

  const value = Number(cleaned);
  if (!Number.isFinite(value) || value <= 0) return null;

  // Plausibility guard: monthly NYC rent, not an annual salary or a zip code.
  if (value > 100_000) return null;
  return Math.round(value);
}

const BUDGET_PATTERNS: RegExp[] = [
  /(?:under|below|less than|at most|max(?:imum)?|up to|no more than|cheaper than|within)\s*\$?\s*([\d,.]+k?)/i,
  /\$\s*([\d,.]+k?)\s*(?:or less|or under|max)/i,
  /budget(?:\s+of|\s+is|:)?\s*\$?\s*([\d,.]+k?)/i,
  /\$\s*([\d,.]+k?)\s*(?:\/|\s+per\s+|\s+a\s+)(?:mo|month)/i,
  /\$\s*([\d,.]+k?)/i,
];

function extractBudget(query: string): number | null {
  for (const pattern of BUDGET_PATTERNS) {
    const match = pattern.exec(query);
    if (match) {
      const amount = parseAmount(match[1]);
      if (amount !== null) return amount;
    }
  }
  return null;
}

function extractCampus(query: string): CampusId | null {
  let best: { id: CampusId; length: number } | null = null;

  for (const campus of CAMPUSES) {
    for (const alias of campus.aliases) {
      if (mentions(query, alias) && (!best || alias.length > best.length)) {
        // Longest alias wins, so "brooklyn college" beats a bare "brooklyn".
        best = { id: campus.id, length: alias.length };
      }
    }
  }

  return best?.id ?? null;
}

const ROOM_TYPE_PATTERNS: Array<[RoomTypeFilter, string[]]> = [
  ["subsidized", ["nycha", "subsidized", "section 8", "affordable", "housing connect", "hpd", "lottery", "income restricted", "voucher"]],
  ["shared-room", ["shared room", "share a room", "shared rooms", "roommate", "bunk", "share with"]],
  ["private-room", ["private room", "private rooms", "own room", "single room", "room rental", "rooms"]],
  ["studio", ["studio", "studios", "self contained", "own place", "alone"]],
];

function extractRoomType(query: string): RoomTypeFilter | null {
  for (const [roomType, patterns] of ROOM_TYPE_PATTERNS) {
    if (patterns.some((pattern) => mentions(query, pattern))) return roomType;
  }
  // Bare "room" is ambiguous between private and shared; default to private,
  // which is what students overwhelmingly mean, and say so in the chips.
  if (mentions(query, "room")) return "private-room";
  return null;
}

/* ------------------------------------------------------------------ */
/* Entry point                                                         */
/* ------------------------------------------------------------------ */

/**
 * Pure, synchronous query parser. Safe to call on every keystroke if needed.
 */
export function parseQueryText(request: ParseQueryRequest): ParseQueryResponse {
  const query = (request.query ?? "").trim();
  const current = request.currentFilters ?? {};

  if (query.length === 0) {
    return {
      query,
      filters: {},
      interpretations: [],
      unsupportedLocation: null,
      confidence: 0,
    };
  }

  const normalized = query.toLowerCase();
  const unsupportedLocation = detectUnsupportedLocation(normalized);

  const campusId = extractCampus(normalized);
  const maxBudget = extractBudget(normalized);
  const roomType = extractRoomType(normalized);

  const filters: ParsedFilters = {};
  const interpretations: string[] = [];
  let signals = 0;

  if (campusId) {
    filters.campusId = campusId;
    interpretations.push(`Near ${getCampus(campusId)?.shortName ?? campusId}`);
    signals += 1;
  }

  if (maxBudget !== null) {
    filters.maxBudget = maxBudget;
    interpretations.push(`Budget up to ${formatMoney(maxBudget)}/mo`);
    signals += 1;
  }

  if (roomType) {
    filters.roomType = roomType;
    interpretations.push(`${ROOM_TYPE_FILTER_LABELS[roomType]} listings`);
    signals += 1;
  }

  // An unsupported place is a strong signal that the student's intent was
  // understood even though we cannot serve it, so keep the campus they already
  // had rather than clearing the map out from under them.
  if (unsupportedLocation && !campusId && current.campusId) {
    filters.campusId = current.campusId;
  }

  if (signals === 0 && !unsupportedLocation) {
    interpretations.push("No filters recognised — try naming a campus, a budget, or a room type");
  }

  // Confidence scales with how much we actually pinned down. An unsupported
  // location caps it, because the one thing we matched is something we cannot
  // serve.
  const confidence = unsupportedLocation
    ? Math.min(0.4, 0.15 * signals + 0.25)
    : Math.min(1, signals / 2.2);

  return {
    query,
    filters,
    interpretations,
    unsupportedLocation,
    confidence: Number(confidence.toFixed(2)),
  };
}
