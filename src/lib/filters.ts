import { getCampus } from "@/data/campuses";
import type {
  Filters,
  Listing,
  ListingWithContext,
  SortKey,
  SupportProfile,
} from "@/types";
import { distanceInMiles, estimateCommuteMinutes } from "./geo";
import { formatMoney, ROOM_TYPE_LABELS } from "./format";

/** Rent plus estimated utilities — the number a student actually pays. */
export function trueMonthlyCost(listing: Listing): number | null {
  if (listing.price === null) return null;
  return listing.price + (listing.utilities.estimatedMonthly ?? 0);
}

const INCOME_CEILINGS: Record<string, number> = {
  "under-20k": 20_000,
  "20k-40k": 40_000,
  "40k-60k": 60_000,
};

/**
 * Why a listing is worth a second look given the optional profile.
 *
 * These strings are decoration on a card that would have been shown anyway.
 * Nothing in here can remove a listing from the results.
 */
function profileHighlightsFor(listing: Listing, profile: SupportProfile): string[] {
  const highlights: string[] = [];

  const ceiling = profile.incomeBracket ? INCOME_CEILINGS[profile.incomeBracket] : undefined;
  if (ceiling !== undefined && listing.eligibility.incomeCapAnnual !== null) {
    if (ceiling <= listing.eligibility.incomeCapAnnual) {
      highlights.push("Your income band fits this programme's cap");
    }
  }

  if (ceiling !== undefined && ceiling <= 40_000 && listing.eligibility.nychaOrHpd) {
    highlights.push("Subsidised unit — worth applying at your income band");
  }

  if (profile.studentStatus === "international-visa" && listing.eligibility.voucherFriendly) {
    highlights.push("Flexible on guarantors and credit history");
  }

  if (
    (profile.workStatus === "working-part-time" ||
      profile.workStatus === "working-full-time" ||
      profile.workStatus === "commuting-between-job-and-campus") &&
    listing.connectivity.transit.walkMinutes <= 5
  ) {
    highlights.push(`${listing.connectivity.transit.walkMinutes} min to the subway`);
  }

  if (listing.connectivity.bigAppleConnect) {
    highlights.push("Big Apple Connect: free broadband");
  }

  return highlights;
}

/**
 * Joins each listing to the active campus and profile.
 *
 * Runs over the whole catalog, before filtering, so that the empty state can
 * reason about what the student is missing.
 */
export function withContext(
  listings: Listing[],
  filters: Filters,
  profile: SupportProfile,
): ListingWithContext[] {
  const campus = getCampus(filters.campusId);

  return listings.map((listing) => {
    const distanceMiles = campus
      ? distanceInMiles(listing.coordinates, campus.coordinates)
      : null;

    const cost = trueMonthlyCost(listing);

    return {
      listing,
      distanceMiles,
      commuteMinutes:
        distanceMiles === null
          ? null
          : estimateCommuteMinutes(distanceMiles, listing.connectivity.transit),
      // Flagged on true cost, not on rent: a $1,175 room with $95 of utilities
      // breaks a $1,200 budget even though its advertised rent does not.
      overBudget:
        filters.maxBudget !== null && cost !== null && cost > filters.maxBudget,
      trueMonthlyCost: cost,
      profileHighlights: profileHighlightsFor(listing, profile),
    };
  });
}

/**
 * The one place a listing can be removed from the results.
 *
 * Two rules worth stating out loud:
 *  - A listing with no published rent is never removed by a budget. We show it
 *    with a "Price Not Listed" badge instead of pretending it does not exist.
 *  - The support profile is not consulted here at all.
 */
export function applyFilters(
  rows: ListingWithContext[],
  filters: Filters,
): ListingWithContext[] {
  return rows.filter(({ listing }) => {
    if (filters.roomType !== "all" && listing.roomType !== filters.roomType) {
      return false;
    }

    if (filters.maxBudget !== null && listing.price !== null) {
      if (listing.price > filters.maxBudget) return false;
    }

    return true;
  });
}

/** Null rents and unknown distances always sort last, whatever the key. */
export function sortListings(
  rows: ListingWithContext[],
  sortKey: SortKey,
): ListingWithContext[] {
  const sorted = [...rows];

  const nullsLast = (a: number | null, b: number | null): number => {
    if (a === null && b === null) return 0;
    if (a === null) return 1;
    if (b === null) return -1;
    return a - b;
  };

  sorted.sort((a, b) => {
    switch (sortKey) {
      case "price":
        return (
          nullsLast(a.listing.price, b.listing.price) ||
          nullsLast(a.distanceMiles, b.distanceMiles)
        );
      case "true-cost":
        return (
          nullsLast(a.trueMonthlyCost, b.trueMonthlyCost) ||
          nullsLast(a.distanceMiles, b.distanceMiles)
        );
      case "distance":
      default:
        return (
          nullsLast(a.distanceMiles, b.distanceMiles) ||
          nullsLast(a.listing.price, b.listing.price)
        );
    }
  });

  return sorted;
}

/* ------------------------------------------------------------------ */
/* Empty-state recovery                                                */
/* ------------------------------------------------------------------ */

export interface RecoverySuggestion {
  id: string;
  label: string;
  /** How many listings this change would bring back. */
  resultCount: number;
  /** The filter change to apply when the student clicks it. */
  nextFilters: Filters;
}

/**
 * Turns "0 results" into a set of one-click ways out.
 *
 * Every suggestion is checked against the real catalog first, so the UI never
 * promises results that a relaxed filter would not actually return.
 */
export function buildRecoverySuggestions(
  allRows: ListingWithContext[],
  filters: Filters,
): RecoverySuggestion[] {
  const suggestions: RecoverySuggestion[] = [];

  const countFor = (next: Filters) => applyFilters(allRows, next).length;

  // 1. Raise the budget to the cheapest listing that otherwise matches.
  if (filters.maxBudget !== null) {
    const withoutBudget = applyFilters(allRows, { ...filters, maxBudget: null });
    const cheapest = withoutBudget
      .map((row) => row.listing.price)
      .filter((price): price is number => price !== null)
      .sort((a, b) => a - b)[0];

    if (cheapest !== undefined && cheapest > filters.maxBudget) {
      const nextFilters = { ...filters, maxBudget: cheapest };
      suggestions.push({
        id: "raise-budget",
        label: `Raise budget to ${formatMoney(cheapest)}`,
        resultCount: countFor(nextFilters),
        nextFilters,
      });
    }
  }

  // 2. Open up the room type, cheapest alternative first.
  if (filters.roomType !== "all") {
    const alternatives = (["shared-room", "private-room", "studio", "subsidized"] as const)
      .filter((type) => type !== filters.roomType)
      .map((type) => {
        const nextFilters: Filters = { ...filters, roomType: type };
        return { type, nextFilters, resultCount: countFor(nextFilters) };
      })
      .filter((candidate) => candidate.resultCount > 0)
      .sort((a, b) => b.resultCount - a.resultCount);

    const best = alternatives[0];
    if (best) {
      suggestions.push({
        id: `room-type-${best.type}`,
        label: `Include ${ROOM_TYPE_LABELS[best.type]}s`,
        resultCount: best.resultCount,
        nextFilters: best.nextFilters,
      });
    }

    const anyType: Filters = { ...filters, roomType: "all" };
    const anyTypeCount = countFor(anyType);
    if (anyTypeCount > 0) {
      suggestions.push({
        id: "any-room-type",
        label: "Show every room type",
        resultCount: anyTypeCount,
        nextFilters: anyType,
      });
    }
  }

  // 3. Last resort: clear everything but the campus.
  const campusOnly: Filters = {
    campusId: filters.campusId,
    maxBudget: null,
    roomType: "all",
  };
  if (countFor(campusOnly) > 0) {
    suggestions.push({
      id: "clear-filters",
      label: "Clear budget and room type",
      resultCount: countFor(campusOnly),
      nextFilters: campusOnly,
    });
  }

  // De-duplicate by the filter state each suggestion lands on.
  const seen = new Set<string>();
  return suggestions.filter((suggestion) => {
    const key = JSON.stringify(suggestion.nextFilters);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export const DEFAULT_FILTERS: Filters = {
  campusId: null,
  maxBudget: null,
  roomType: "all",
};
