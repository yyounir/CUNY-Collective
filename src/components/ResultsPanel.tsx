"use client";

import { Inbox, SearchX, SlidersHorizontal } from "lucide-react";
import type { RefObject } from "react";
import type { Campus, Filters, ListingWithContext } from "@/types";
import type { RecoverySuggestion } from "@/lib/filters";
import { formatMoney, ROOM_TYPE_FILTER_LABELS } from "@/lib/format";
import { ListingCard } from "./ListingCard";

export interface ResultsPanelProps {
  rows: ListingWithContext[];
  totalInCatalog: number;
  filters: Filters;
  campus: Campus | null;
  selectedId: string | null;
  suggestions: RecoverySuggestion[];
  onSelect: (listingId: string) => void;
  onOpenOrb: (listingId: string) => void;
  onApplySuggestion: (filters: Filters) => void;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
}

function activeFilterSummary(filters: Filters, campus: Campus | null): string[] {
  const parts: string[] = [];
  if (campus) parts.push(`near ${campus.shortName}`);
  if (filters.maxBudget !== null) parts.push(`under ${formatMoney(filters.maxBudget)}/mo`);
  if (filters.roomType !== "all") {
    parts.push(`${ROOM_TYPE_FILTER_LABELS[filters.roomType].toLowerCase()} only`);
  }
  return parts;
}

export function ResultsPanel({
  rows,
  totalInCatalog,
  filters,
  campus,
  selectedId,
  suggestions,
  onSelect,
  onOpenOrb,
  onApplySuggestion,
  scrollContainerRef,
}: ResultsPanelProps) {
  const summary = activeFilterSummary(filters, campus);
  const hiddenCount = totalInCatalog - rows.length;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-line px-4 py-3">
        <h2 className="text-lg font-extrabold">
          {rows.length} {rows.length === 1 ? "listing" : "listings"}
          {summary.length > 0 ? (
            <span className="font-medium text-muted"> {summary.join(", ")}</span>
          ) : (
            <span className="font-medium text-muted"> across NYC</span>
          )}
        </h2>
        <p className="text-xs text-muted" aria-live="polite">
          {hiddenCount > 0
            ? `${hiddenCount} of ${totalInCatalog} filtered out`
            : `All ${totalInCatalog} shown`}
        </p>
      </div>

      <div
        ref={scrollContainerRef}
        id="results"
        className="scrollbar-slim min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3"
      >
        {rows.length > 0 ? (
          <ul className="space-y-2.5">
            {rows.map((row) => (
              <li key={row.listing.id}>
                <ListingCard
                  row={row}
                  selected={selectedId === row.listing.id}
                  campusShortName={campus?.shortName ?? null}
                  maxBudget={filters.maxBudget}
                  onSelect={() => onSelect(row.listing.id)}
                  onOpenOrb={() => onOpenOrb(row.listing.id)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            filters={filters}
            campus={campus}
            suggestions={suggestions}
            onApplySuggestion={onApplySuggestion}
          />
        )}

        {rows.length > 0 ? (
          <p className="mt-4 rounded-xl border border-line bg-surface-sunken px-3 py-2.5 text-[11px] leading-relaxed text-muted">
            Listings with no published rent are shown, never hidden — a missing price is a question
            to ask, not a reason to lose a listing. Commute times are estimates from straight-line
            distance; confirm with the MTA before you travel.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function EmptyState({
  filters,
  campus,
  suggestions,
  onApplySuggestion,
}: {
  filters: Filters;
  campus: Campus | null;
  suggestions: RecoverySuggestion[];
  onApplySuggestion: (filters: Filters) => void;
}) {
  const constraints = activeFilterSummary(filters, campus);

  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <span
        aria-hidden="true"
        className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-surface-sunken text-muted"
      >
        {constraints.length > 0 ? (
          <SearchX className="h-7 w-7" />
        ) : (
          <Inbox className="h-7 w-7" />
        )}
      </span>

      <h3 className="mt-4 text-lg font-extrabold">No listings match those filters.</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        {constraints.length > 0 ? (
          <>
            Nothing in the catalog is{" "}
            <strong className="text-ink">{constraints.join(", ")}</strong>. That is a real answer,
            not an error — here is what would open things up.
          </>
        ) : (
          "The catalog is empty. Try resetting your filters."
        )}
      </p>

      {suggestions.length > 0 ? (
        <ul className="mt-5 space-y-2 text-left">
          {suggestions.map((suggestion) => (
            <li key={suggestion.id}>
              <button
                type="button"
                onClick={() => onApplySuggestion(suggestion.nextFilters)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3.5 py-3 text-sm font-bold text-ink transition-colors hover:border-green hover:bg-green-soft hover:text-green-ink"
              >
                <span className="inline-flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-green" aria-hidden="true" />
                  {suggestion.label}
                </span>
                <span className="shrink-0 rounded-full bg-green-soft px-2 py-0.5 text-xs font-bold text-green-ink">
                  {suggestion.resultCount}{" "}
                  {suggestion.resultCount === 1 ? "listing" : "listings"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
