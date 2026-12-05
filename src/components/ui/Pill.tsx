"use client";

import type { ReactNode } from "react";

export interface PillProps {
  children: ReactNode;
  selected: boolean;
  onClick: () => void;
  /** Rendered after the label, e.g. a result count. */
  suffix?: ReactNode;
  className?: string;
}

/** Single-select segmented control option. Uses aria-pressed, not a radio. */
export function Pill({ children, selected, onClick, suffix, className = "" }: PillProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={[
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors",
        selected
          ? "border-green bg-green text-white"
          : "border-line bg-surface text-ink hover:border-green-bright hover:bg-green-soft",
        className,
      ].join(" ")}
    >
      {children}
      {suffix !== undefined ? (
        <span className={selected ? "text-white/75" : "text-muted"}>{suffix}</span>
      ) : null}
    </button>
  );
}
