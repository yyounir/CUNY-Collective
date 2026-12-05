"use client";

import { Loader2, Search, ServerCog, Sparkles, WifiOff, X } from "lucide-react";
import { useId } from "react";
import type { ParseQueryResult } from "@/types/api";
import { LOW_CONFIDENCE } from "@/types/api";

const EXAMPLE_QUERIES = [
  "Find rooms under $1,200 near BMCC",
  "NYCHA studios near Lehman",
  "Shared rooms under $900 near Brooklyn College",
];

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (query: string) => void;
  isParsing: boolean;
  lastResult: ParseQueryResult | null;
  resultCount: number;
}

/**
 * The hero search input.
 *
 * Whatever the parser infers is shown back as editable chips, so a student can
 * see — and correct in the filter bar below — every assumption made about
 * their words. No silent query rewriting.
 */
export function SearchBar({
  value,
  onChange,
  onSubmit,
  isParsing,
  lastResult,
  resultCount,
}: SearchBarProps) {
  const inputId = useId();

  const lowConfidence =
    lastResult !== null &&
    lastResult.query.length > 0 &&
    lastResult.confidence < LOW_CONFIDENCE &&
    lastResult.unsupportedLocation === null;

  return (
    <section className="mx-auto w-full max-w-[1500px] px-4 pt-6 sm:px-6">
      <h1 className="max-w-3xl text-[clamp(1.9rem,4.2vw,3.1rem)] font-extrabold leading-[1.02] tracking-[-0.055em]">
        Know the whole cost before you spend a fare.
      </h1>
      <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted">
        Student housing near CUNY campuses with rent, utilities, move-in costs, commute and your
        tenant rights all on the same card.
      </p>

      <form
        className="mt-5"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(value);
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          Search for student housing in plain English
        </label>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id={inputId}
              type="search"
              value={value}
              onChange={(event) => onChange(event.target.value)}
              placeholder={'Try "Find rooms under $1,200 near BMCC"...'}
              autoComplete="off"
              enterKeyHint="search"
              className="w-full rounded-xl border-2 border-line bg-surface py-3.5 pl-12 pr-11 text-base text-ink shadow-sm transition-colors placeholder:text-muted/80 focus:border-green-bright"
            />
            {value ? (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  onSubmit("");
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted transition-colors hover:bg-surface-sunken hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">Clear search</span>
              </button>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isParsing}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green px-7 py-3.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-green-deep disabled:opacity-70"
          >
            {isParsing ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            )}
            {isParsing ? "Reading…" : "Search"}
          </button>
        </div>
      </form>

      {/* What the parser understood, and where the answer came from. */}
      <div className="mt-3 flex min-h-[26px] flex-wrap items-center gap-2" aria-live="polite">
        {lastResult && lastResult.interpretations.length > 0 ? (
          <>
            <span className="text-xs font-bold uppercase tracking-wide text-muted">
              Understood as
            </span>
            {lastResult.interpretations.map((interpretation) => (
              <span
                key={interpretation}
                className="rounded-full border border-green-soft bg-green-soft px-2.5 py-1 text-xs font-semibold text-green-ink"
              >
                {interpretation}
              </span>
            ))}
            <span className="text-xs text-muted">
              · {resultCount} {resultCount === 1 ? "listing" : "listings"} · edit anything below
            </span>
          </>
        ) : (
          <>
            <span className="text-xs font-bold uppercase tracking-wide text-muted">Try</span>
            {EXAMPLE_QUERIES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => {
                  onChange(example);
                  onSubmit(example);
                }}
                className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-muted transition-colors hover:border-green-bright hover:bg-green-soft hover:text-green-ink"
              >
                {example}
              </button>
            ))}
          </>
        )}

        {lastResult?.source === "local" && lastResult.query.length > 0 ? (
          <span
            className="inline-flex items-center gap-1 rounded-full border border-gold-soft bg-gold-soft px-2.5 py-1 text-xs font-semibold text-gold-ink"
            title="The parse-query API was unreachable, so the search was parsed in your browser instead. Results are unaffected."
          >
            <WifiOff className="h-3 w-3" aria-hidden="true" />
            Parsed offline
          </span>
        ) : null}

        {lastResult?.source === "api" && lastResult.query.length > 0 ? (
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <ServerCog className="h-3 w-3" aria-hidden="true" />
            via /api/parse-query
          </span>
        ) : null}
      </div>

      {lowConfidence ? (
        <p className="mt-1 text-xs text-gold-ink">
          Only part of that was clear to us. Set the campus, budget and room type below to be
          certain.
        </p>
      ) : null}
    </section>
  );
}
