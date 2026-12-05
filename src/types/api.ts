/**
 * Frontend <-> backend integration contract.
 *
 * These types are the whole agreement between this UI and whatever eventually
 * serves it (FastAPI + an Ollama-backed parser, per the AX1S plan). The UI
 * never reaches past this file: swap the transport in `src/services/searchApi.ts`
 * and nothing in `src/components` has to change.
 */

import type { CampusId, Filters, Listing, RoomTypeFilter } from "./index";

/* ------------------------------------------------------------------ */
/* POST /api/parse-query                                               */
/* ------------------------------------------------------------------ */

export interface ParseQueryRequest {
  /** Raw text exactly as the student typed it. */
  query: string;
  /**
   * Filters currently shown in the UI. The parser may use them as defaults so
   * that "under $900" alone keeps the campus the student already picked.
   */
  currentFilters?: Partial<Filters>;
}

/** Filters the parser was able to extract. Every field is optional. */
export interface ParsedFilters {
  campusId?: CampusId | null;
  maxBudget?: number | null;
  roomType?: RoomTypeFilter;
}

/**
 * A location the student asked for that AX1S does not cover yet.
 * Presence of this object is what drives the "outside NYC" banner.
 */
export interface UnsupportedLocation {
  /** The phrase we matched, e.g. "ucla". */
  term: string;
  /** Human-readable place name, e.g. "UCLA (Los Angeles, CA)". */
  label: string;
  /** Campuses we suggest instead, as one-click chips. */
  suggestedCampusIds: CampusId[];
}

export interface ParseQueryResponse {
  /** Echo of the input, so a late response can be matched to its request. */
  query: string;
  filters: ParsedFilters;
  /**
   * Short human-readable statements of what the parser understood, rendered as
   * chips under the search bar. Transparency: the student can see and correct
   * every inference before it changes their results.
   */
  interpretations: string[];
  /** Null when the query stayed inside NYC. */
  unsupportedLocation: UnsupportedLocation | null;
  /** 0–1. Below `LOW_CONFIDENCE` the UI invites the student to use the filters. */
  confidence: number;
}

/** What the service layer hands the UI: the response plus its provenance. */
export interface ParseQueryResult extends ParseQueryResponse {
  /**
   * `api` — parsed by the server.
   * `local` — the server was unreachable or slow, parsed in the browser.
   * The UI surfaces this so a demo never silently lies about its data path.
   */
  source: "api" | "local";
}

/* ------------------------------------------------------------------ */
/* GET /api/listings  (not yet wired — contract only)                  */
/* ------------------------------------------------------------------ */

export interface ListingsRequest {
  campusId?: CampusId | null;
  maxBudget?: number | null;
  roomType?: RoomTypeFilter;
  /** Server-side paging, for when the catalog outgrows the mock file. */
  cursor?: string | null;
  limit?: number;
}

export interface ListingsResponse {
  listings: Listing[];
  total: number;
  nextCursor: string | null;
  /** Provenance of this page, shown in the results header. */
  sources: Array<{ source: Listing["dataSource"]; count: number }>;
}

/** Confidence under this value triggers the "check these filters" nudge. */
export const LOW_CONFIDENCE = 0.5;
