"use client";

import { ArrowUpDown, GraduationCap, RotateCcw, Wallet } from "lucide-react";
import { useId } from "react";
import { CAMPUSES } from "@/data/campuses";
import { ROOM_TYPE_FILTER_LABELS } from "@/lib/format";
import type { CampusId, Filters, RoomTypeFilter, SortKey } from "@/types";
import { Pill } from "./ui/Pill";

const ROOM_TYPE_ORDER: RoomTypeFilter[] = [
  "all",
  "private-room",
  "shared-room",
  "studio",
  "subsidized",
];

const BUDGET_MIN = 400;
const BUDGET_MAX = 3000;
const BUDGET_STEP = 25;

const SORT_LABELS: Record<SortKey, string> = {
  distance: "Closest to campus",
  price: "Lowest rent",
  "true-cost": "Lowest total cost",
};

export interface FilterBarProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  onReset: () => void;
  sortKey: SortKey;
  onSortChange: (sortKey: SortKey) => void;
  /** Result count per room type, so the pills can show what is behind them. */
  countsByRoomType: Record<RoomTypeFilter, number>;
  isDirty: boolean;
}

/**
 * Editable filter controls, bound to the same state the search bar writes to.
 *
 * This is the bidirectional half of the contract: typing a query moves these
 * controls, and moving these controls re-runs the results without touching the
 * query text. Neither direction is hidden from the student.
 */
export function FilterBar({
  filters,
  onChange,
  onReset,
  sortKey,
  onSortChange,
  countsByRoomType,
  isDirty,
}: FilterBarProps) {
  const campusId = useId();
  const budgetId = useId();
  const sortId = useId();

  const budgetValue = filters.maxBudget ?? BUDGET_MAX;

  const setBudget = (raw: number | null) => {
    if (raw === null) {
      onChange({ ...filters, maxBudget: null });
      return;
    }
    const clamped = Math.min(Math.max(Math.round(raw), 0), 99_999);
    onChange({ ...filters, maxBudget: clamped });
  };

  return (
    <section
      aria-label="Filter listings"
      className="mx-auto mt-4 w-full max-w-[1500px] px-4 sm:px-6"
    >
      <div className="rounded-2xl border border-line bg-surface p-3 shadow-sm sm:p-4">
        <div className="flex flex-wrap items-end gap-3">
          {/* Campus */}
          <div className="min-w-[210px] flex-1">
            <label
              htmlFor={campusId}
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted"
            >
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              Campus
            </label>
            <select
              id={campusId}
              value={filters.campusId ?? ""}
              onChange={(event) =>
                onChange({
                  ...filters,
                  campusId: (event.target.value || null) as CampusId | null,
                })
              }
              className="mt-1.5 w-full rounded-lg border border-line bg-surface-sunken px-3 py-2.5 text-sm font-semibold text-ink"
            >
              <option value="">All NYC — no campus selected</option>
              {CAMPUSES.map((campus) => (
                <option key={campus.id} value={campus.id}>
                  {campus.shortName} — {campus.neighborhood}
                </option>
              ))}
            </select>
          </div>

          {/* Budget: number input and slider, bound to one value */}
          <div className="min-w-[230px] flex-1">
            <label
              htmlFor={budgetId}
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted"
            >
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              Max monthly budget
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">
                  $
                </span>
                <input
                  id={budgetId}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={BUDGET_STEP}
                  value={filters.maxBudget ?? ""}
                  placeholder="Any"
                  onChange={(event) =>
                    setBudget(event.target.value === "" ? null : Number(event.target.value))
                  }
                  className="w-[108px] rounded-lg border border-line bg-surface-sunken py-2.5 pl-6 pr-2 text-sm font-semibold text-ink"
                />
              </div>
              <input
                type="range"
                min={BUDGET_MIN}
                max={BUDGET_MAX}
                step={BUDGET_STEP}
                value={budgetValue}
                aria-label="Max monthly budget slider"
                onChange={(event) => setBudget(Number(event.target.value))}
                className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-line accent-green"
              />
            </div>
          </div>

          {/* Sort */}
          <div className="min-w-[180px]">
            <label
              htmlFor={sortId}
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted"
            >
              <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
              Sort by
            </label>
            <select
              id={sortId}
              value={sortKey}
              onChange={(event) => onSortChange(event.target.value as SortKey)}
              className="mt-1.5 w-full rounded-lg border border-line bg-surface-sunken px-3 py-2.5 text-sm font-semibold text-ink"
            >
              {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                <option key={key} value={key} disabled={key === "distance" && !filters.campusId}>
                  {SORT_LABELS[key]}
                  {key === "distance" && !filters.campusId ? " (pick a campus)" : ""}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onReset}
            disabled={!isDirty}
            className="inline-flex items-center gap-2 rounded-lg border border-line px-3.5 py-2.5 text-sm font-semibold text-muted transition-colors enabled:hover:border-green-bright enabled:hover:bg-green-soft enabled:hover:text-green-ink disabled:opacity-45"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </button>
        </div>

        {/* Room type */}
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <span className="text-xs font-bold uppercase tracking-wide text-muted">Room type</span>
          {ROOM_TYPE_ORDER.map((roomType) => (
            <Pill
              key={roomType}
              selected={filters.roomType === roomType}
              onClick={() => onChange({ ...filters, roomType })}
              suffix={countsByRoomType[roomType]}
            >
              {ROOM_TYPE_FILTER_LABELS[roomType]}
            </Pill>
          ))}
        </div>
      </div>
    </section>
  );
}
