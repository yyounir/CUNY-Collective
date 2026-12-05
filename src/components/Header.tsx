"use client";

import { MoveUpRight, ShieldCheck, Sparkles } from "lucide-react";
import type { SupportProfile } from "@/types";
import { isProfileEmpty } from "@/data/resources";

export interface HeaderProps {
  profile: SupportProfile;
  onOpenProfile: () => void;
}

/** Brand bar plus the single, non-intrusive entry point to the optional survey. */
export function Header({ profile, onOpenProfile }: HeaderProps) {
  const hasProfile = !isProfileEmpty(profile);
  const answered = [
    profile.campusId,
    profile.workStatus,
    profile.incomeBracket,
    profile.studentStatus,
  ].filter(Boolean).length;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-green text-white"
          >
            <MoveUpRight className="h-5 w-5" strokeWidth={2.5} />
          </span>
          <div className="min-w-0">
            <p className="flex items-baseline gap-2 text-[22px] font-extrabold leading-none tracking-[-0.045em]">
              AX1S
              <span className="text-[15px] font-medium italic text-muted">
                Before You Visit
              </span>
            </p>
            <p className="mt-1 truncate text-xs text-muted">
              CUNY Student Housing &amp; Urban Equity
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenProfile}
          className={[
            "ml-auto inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors",
            hasProfile
              ? "border-green bg-green-soft text-green-ink hover:bg-green hover:text-white"
              : "border-line bg-surface text-ink hover:border-green-bright hover:bg-green-soft",
          ].join(" ")}
        >
          {hasProfile ? (
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">
            {hasProfile ? `Support profile · ${answered} of 4` : "Student Support Profile"}
          </span>
          <span className="sm:hidden">{hasProfile ? "Profile" : "Support"}</span>
          <span className="rounded-full bg-ink/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide">
            Optional
          </span>
        </button>
      </div>
    </header>
  );
}
