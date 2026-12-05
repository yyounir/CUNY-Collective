"use client";

import { GraduationCap, MapPinned } from "lucide-react";
import { useMemo } from "react";
import type { Campus, Coordinates, ListingWithContext } from "@/types";
import { formatMoney } from "@/lib/format";

export interface MapFallbackProps {
  rows: ListingWithContext[];
  campus: Campus | null;
  selectedId: string | null;
  onSelect: (listingId: string) => void;
  reason: string;
}

/**
 * A map that works without WebGL.
 *
 * If MapLibre cannot start — no WebGL, a locked-down browser, a blocked CDN —
 * students still get the spatial relationship between listings and campus via
 * a plain linear projection onto a grid. Degraded, not broken: pins remain
 * clickable and keyboard-reachable.
 */
export function MapFallback({ rows, campus, selectedId, onSelect, reason }: MapFallbackProps) {
  const points = useMemo(() => {
    const coords: Coordinates[] = rows.map((row) => row.listing.coordinates);
    if (campus) coords.push(campus.coordinates);

    if (coords.length === 0) return null;

    const lngs = coords.map(([lng]) => lng);
    const lats = coords.map(([, lat]) => lat);

    let minLng = Math.min(...lngs);
    let maxLng = Math.max(...lngs);
    let minLat = Math.min(...lats);
    let maxLat = Math.max(...lats);

    // Give a single point (or a tight cluster) room to breathe.
    const spanLng = Math.max(maxLng - minLng, 0.01);
    const spanLat = Math.max(maxLat - minLat, 0.01);
    const padLng = spanLng * 0.14;
    const padLat = spanLat * 0.14;

    minLng -= padLng;
    maxLng += padLng;
    minLat -= padLat;
    maxLat += padLat;

    const project = ([lng, lat]: Coordinates) => ({
      left: `${((lng - minLng) / (maxLng - minLng)) * 100}%`,
      top: `${(1 - (lat - minLat) / (maxLat - minLat)) * 100}%`,
    });

    return { project };
  }, [rows, campus]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-surface-sunken">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />

      <p className="absolute inset-x-3 top-3 z-20 flex items-start gap-2 rounded-xl border border-gold bg-gold-soft px-3 py-2 text-xs font-semibold text-gold-ink">
        <MapPinned className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Interactive map unavailable ({reason}). Pins below show relative positions only — the
          listings themselves are unaffected.
        </span>
      </p>

      {points
        ? rows.map((row) => {
            const position = points.project(row.listing.coordinates);
            const selected = selectedId === row.listing.id;
            return (
              <button
                key={row.listing.id}
                type="button"
                onClick={() => onSelect(row.listing.id)}
                style={position}
                className={[
                  "absolute z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border-2 px-2 py-0.5 text-[11px] font-extrabold shadow-sm transition-transform",
                  selected
                    ? "z-20 scale-110 border-ink bg-green text-white"
                    : "border-white bg-green text-white hover:scale-105",
                ].join(" ")}
              >
                {formatMoney(row.listing.price, "—")}
                <span className="sr-only"> · {row.listing.title}</span>
              </button>
            );
          })
        : null}

      {points && campus ? (
        <span
          style={points.project(campus.coordinates)}
          className="absolute z-10 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-full border-2 border-white bg-navy px-2 py-0.5 text-[11px] font-extrabold text-white shadow-sm"
        >
          <GraduationCap className="h-3 w-3" aria-hidden="true" />
          {campus.shortName}
        </span>
      ) : null}
    </div>
  );
}
