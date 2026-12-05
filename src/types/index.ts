/**
 * AX1S — Before You Visit
 * Core domain types for the CUNY student housing frontend.
 *
 * Design principle: every field that affects what a student pays is explicit.
 * `null` is a first-class value — it means "not disclosed", never "$0".
 */

export type Borough =
  | "Manhattan"
  | "Brooklyn"
  | "Queens"
  | "Bronx"
  | "Staten Island";

/** GeoJSON order: [longitude, latitude]. MapLibre expects this ordering. */
export type Coordinates = readonly [number, number];

export type CampusId =
  | "bmcc"
  | "lehman"
  | "brooklyn-college"
  | "hunter"
  | "ccny"
  | "city-tech"
  | "queens-college"
  | "john-jay";

export interface Campus {
  id: CampusId;
  /** Full legal name, used in detail copy. */
  name: string;
  /** Compact label for pins and chips. */
  shortName: string;
  borough: Borough;
  neighborhood: string;
  coordinates: Coordinates;
  /** Lowercase strings the natural-language parser matches against. */
  aliases: string[];
}

export type RoomType = "private-room" | "shared-room" | "studio" | "subsidized";

/** The filter bar adds an "all" sentinel on top of the real room types. */
export type RoomTypeFilter = RoomType | "all";

export type DataSource =
  | "verified-catalog"
  | "nyc-open-data"
  | "nycha"
  | "community-partner";

export interface UtilityInfo {
  /** True when heat/hot water/electric are inside the rent. */
  included: boolean;
  /** Estimated monthly add-on when utilities are NOT included. */
  estimatedMonthly: number | null;
  /** Plain-language explanation shown on the card. */
  note: string;
}

export interface MoveInCosts {
  firstMonthRequired: boolean;
  lastMonthRequired: boolean;
  securityDeposit: number | null;
  brokerFee: number | null;
  /** True when the landlord/partner has waived the broker fee. */
  noBrokerFee: boolean;
  applicationFee: number | null;
  /** Sum of everything due before keys. `null` when rent is undisclosed. */
  estimatedTotal: number | null;
  /** Short card label, e.g. "First + Security, No Broker Fee". */
  summary: string;
}

export interface TransitInfo {
  station: string;
  /** Subway line bullets, e.g. ["1", "A", "C"]. */
  lines: string[];
  walkMinutes: number;
}

export interface Connectivity {
  /** Building is inside a Big Apple Connect (free broadband) coverage zone. */
  bigAppleConnect: boolean;
  broadbandNote: string;
  transit: TransitInfo;
}

export interface OrbTour {
  available: boolean;
  /** Route or URL loaded into the Orb Walk-In viewer iframe. */
  tourUrl: string | null;
  capturedOn: string | null;
  durationMinutes: number | null;
  rooms: string[];
}

export interface UnitSpecs {
  bedrooms: number;
  bathrooms: number;
  /** Number of other tenants sharing the unit; null for a whole studio. */
  sharedWith: number | null;
  squareFeet: number | null;
  furnished: boolean;
  laundry: string;
  floor: string;
  leaseLengthMonths: number;
  availableFrom: string;
  petsAllowed: boolean;
}

export interface Eligibility {
  /** Unit is tied to a NYCHA or HPD waitlist / lottery. */
  nychaOrHpd: boolean;
  /** Household income ceiling in dollars/year, when one applies. */
  incomeCapAnnual: number | null;
  /** Landlord accepts CityFHEPS / student housing vouchers. */
  voucherFriendly: boolean;
  notes: string;
}

export interface Listing {
  id: string;
  title: string;
  neighborhood: string;
  borough: Borough;
  /** Street-level address, intentionally approximate for safety. */
  addressLine: string;
  coordinates: Coordinates;
  /**
   * Monthly rent in dollars, or `null` when the source did not publish one.
   * Null-priced listings are shown, never silently dropped.
   */
  price: number | null;
  /** Shown instead of a number when `price` is null. */
  priceNote: string | null;
  roomType: RoomType;
  thumbnailUrl: string;
  thumbnailAlt: string;
  utilities: UtilityInfo;
  moveIn: MoveInCosts;
  specs: UnitSpecs;
  connectivity: Connectivity;
  eligibility: Eligibility;
  orb: OrbTour;
  dataSource: DataSource;
  /** ISO date the record was last confirmed against its source. */
  lastVerified: string;
  description: string;
  /** Neighborhood/building notes a student should know before travelling. */
  neighborhoodNotes: string[];
  /** NYC tenant-rights reminders relevant to this specific listing. */
  tenantRightsTips: string[];
}

/** A listing joined with everything we computed relative to the active campus. */
export interface ListingWithContext {
  listing: Listing;
  /** Straight-line miles to the selected campus; null when no campus chosen. */
  distanceMiles: number | null;
  /** Rough door-to-door commute estimate in minutes; null when no campus. */
  commuteMinutes: number | null;
  /** True when a budget is set and rent exceeds it (shown, never hidden). */
  overBudget: boolean;
  /** Rent + estimated utilities, the number students actually pay. */
  trueMonthlyCost: number | null;
  /** Reasons this listing matches the optional support profile. */
  profileHighlights: string[];
}

/* ------------------------------------------------------------------ */
/* Filters + optional student support profile                          */
/* ------------------------------------------------------------------ */

export interface Filters {
  campusId: CampusId | null;
  /** Max monthly budget in dollars; null means "no ceiling". */
  maxBudget: number | null;
  roomType: RoomTypeFilter;
}

export type SortKey = "distance" | "price" | "true-cost";

export type IncomeBracket =
  | "under-20k"
  | "20k-40k"
  | "40k-60k"
  | "60k-plus"
  | "prefer-not-to-say";

export type WorkStatus =
  | "full-time-student"
  | "working-part-time"
  | "working-full-time"
  | "commuting-between-job-and-campus"
  | "seeking-work";

export type StudentStatus =
  | "local-undergrad"
  | "international-visa"
  | "grad-student"
  | "transfer-student"
  | "returning-adult-learner";

/**
 * Optional, in-memory only. Never persisted, never sent to a server,
 * and never used to filter listings out of the result set.
 */
export interface SupportProfile {
  campusId: CampusId | null;
  workStatus: WorkStatus | null;
  incomeBracket: IncomeBracket | null;
  studentStatus: StudentStatus | null;
}

export const EMPTY_SUPPORT_PROFILE: SupportProfile = {
  campusId: null,
  workStatus: null,
  incomeBracket: null,
  studentStatus: null,
};

export interface SupportResource {
  id: string;
  title: string;
  body: string;
  /** Drives the icon + colour the resource list renders with. */
  tone: "rights" | "money" | "connectivity" | "campus";
}
