import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export type BadgeTone = "neutral" | "green" | "gold" | "navy" | "outline";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-surface-sunken text-muted border-line",
  green: "bg-green-soft text-green-ink border-green-soft",
  gold: "bg-gold-soft text-gold-ink border-gold-soft",
  navy: "bg-navy-soft text-navy border-navy-soft",
  outline: "bg-transparent text-muted border-line",
};

export interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  icon?: LucideIcon;
  className?: string;
  /** Rendered before the label for screen readers only. */
  srPrefix?: string;
}

/** Small, high-contrast label. Every cost fact on a card is one of these. */
export function Badge({
  children,
  tone = "neutral",
  icon: Icon,
  className = "",
  srPrefix,
}: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold leading-5",
        TONE_CLASSES[tone],
        className,
      ].join(" ")}
    >
      {Icon ? <Icon className="h-3 w-3 shrink-0" aria-hidden="true" /> : null}
      {srPrefix ? <span className="sr-only">{srPrefix} </span> : null}
      {children}
    </span>
  );
}
