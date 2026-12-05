import type { DataSource, RoomType, RoomTypeFilter } from "@/types";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/** `$1,200`. Returns the fallback for null so callers never print "$NaN". */
export function formatMoney(value: number | null, fallback = "Not listed"): string {
  if (value === null || Number.isNaN(value)) return fallback;
  return currency.format(value);
}

export function formatMiles(miles: number | null): string {
  if (miles === null) return "—";
  if (miles < 0.1) return "on campus";
  if (miles < 10) return `${miles.toFixed(1)} mi`;
  return `${Math.round(miles)} mi`;
}

export function formatCommute(minutes: number | null): string {
  if (minutes === null) return "—";
  if (minutes < 60) return `~${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `~${hours} hr` : `~${hours} hr ${rest} min`;
}

export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  "private-room": "Private Room",
  "shared-room": "Shared Room",
  studio: "Studio",
  subsidized: "NYCHA / Subsidized",
};

export const ROOM_TYPE_FILTER_LABELS: Record<RoomTypeFilter, string> = {
  all: "All",
  ...ROOM_TYPE_LABELS,
};

export const DATA_SOURCE_LABELS: Record<DataSource, string> = {
  "verified-catalog": "Verified Catalog",
  "nyc-open-data": "NYC Open Data",
  nycha: "NYCHA",
  "community-partner": "Community Partner",
};

/** 2026-11-28 -> "Nov 28, 2026". Dates are rendered in UTC so the string is stable. */
export function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** "2", "A", "Q" -> the colour MTA uses for that line's bullet. */
export function subwayLineColor(line: string): string {
  const groups: Array<[string[], string]> = [
    [["1", "2", "3"], "#ee352e"],
    [["4", "5", "6"], "#00933c"],
    [["7"], "#b933ad"],
    [["A", "C", "E"], "#0039a6"],
    [["B", "D", "F", "M"], "#ff6319"],
    [["G"], "#6cbe45"],
    [["J", "Z"], "#996633"],
    [["L"], "#a7a9ac"],
    [["N", "Q", "R", "W"], "#fccc0a"],
    [["S"], "#808183"],
  ];
  const upper = line.toUpperCase();
  for (const [lines, color] of groups) {
    if (lines.includes(upper)) return color;
  }
  return "#536862";
}

/** The N/Q/R/W yellow needs dark text to stay readable. */
export function subwayLineTextColor(line: string): string {
  return ["N", "Q", "R", "W"].includes(line.toUpperCase()) ? "#18382f" : "#ffffff";
}
