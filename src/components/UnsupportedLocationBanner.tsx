"use client";

import { Compass, MapPinOff, X } from "lucide-react";
import { getCampus } from "@/data/campuses";
import type { CampusId } from "@/types";
import type { UnsupportedLocation } from "@/types/api";

export interface UnsupportedLocationBannerProps {
  location: UnsupportedLocation;
  onPickCampus: (campusId: CampusId) => void;
  onDismiss: () => void;
}

/**
 * Shown when a student searches somewhere AX1S does not cover.
 *
 * Friendly, specific, and never a dead end: it names what we matched, says
 * plainly what we do cover, and offers one-click campuses so the next step is
 * a single tap rather than a retyped query.
 */
export function UnsupportedLocationBanner({
  location,
  onPickCampus,
  onDismiss,
}: UnsupportedLocationBannerProps) {
  return (
    <section
      role="status"
      className="mx-auto mt-4 w-full max-w-[1500px] px-4 sm:px-6"
    >
      <div className="relative flex flex-wrap items-start gap-3 rounded-2xl border-2 border-navy bg-navy-soft p-4">
        <span
          aria-hidden="true"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-navy text-white"
        >
          <MapPinOff className="h-5 w-5" />
        </span>

        <div className="min-w-0 flex-1 pr-7">
          <h2 className="text-[15px] font-extrabold text-navy">
            AX1S does not cover {location.label} yet.
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-navy/85">
            We matched <strong>&ldquo;{location.term}&rdquo;</strong> in your search. Right now AX1S
            only maps housing across the five boroughs of New York City and the CUNY campus
            network — the cost, transit and tenant-rights data behind every card is NYC-specific,
            and we would rather tell you that than show you something we cannot stand behind.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-navy/80">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Search a CUNY campus instead
            </span>
            {location.suggestedCampusIds.map((campusId) => {
              const campus = getCampus(campusId);
              if (!campus) return null;
              return (
                <button
                  key={campusId}
                  type="button"
                  onClick={() => onPickCampus(campusId)}
                  className="rounded-full border border-navy bg-surface px-3 py-1.5 text-xs font-bold text-navy transition-colors hover:bg-navy hover:text-white"
                >
                  {campus.shortName}
                  <span className="ml-1 font-medium opacity-70">{campus.borough}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="absolute right-3 top-3 rounded-lg p-1.5 text-navy/70 transition-colors hover:bg-surface hover:text-navy"
        >
          <X className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">Dismiss this notice</span>
        </button>
      </div>
    </section>
  );
}
