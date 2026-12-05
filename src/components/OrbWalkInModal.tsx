"use client";

import { ExternalLink, Monitor, Orbit, Smartphone, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { Listing } from "@/types";
import { formatDate } from "@/lib/format";

export interface OrbWalkInModalProps {
  listing: Listing | null;
  open: boolean;
  onClose: () => void;
}

/**
 * The Orb Walk-In launcher.
 *
 * The tour itself is an embedded document, loaded in a sandboxed iframe so a
 * third-party capture provider can never reach into this page. The mobile
 * viewport toggle exists because most students take the tour on a phone, and
 * the demo should be checkable at that size without a device.
 */
export function OrbWalkInModal({ listing, open, onClose }: OrbWalkInModalProps) {
  const [mobileViewport, setMobileViewport] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => panelRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  if (!open || !listing || !listing.orb.tourUrl) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-0 sm:p-6">
      <button
        type="button"
        aria-label="Close the Orb Walk-In tour"
        onClick={onClose}
        tabIndex={-1}
        className="absolute inset-0 cursor-default bg-ink/70 backdrop-blur-sm"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="relative z-10 flex h-full w-full flex-col overflow-hidden bg-surface shadow-2xl outline-none sm:h-auto sm:max-h-[92vh] sm:max-w-5xl sm:rounded-2xl"
      >
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <span
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full"
            style={{
              background:
                "radial-gradient(circle at 35% 30%, #ecffed 0%, #9ce6c2 24%, #337e79 53%, #172d4b 80%)",
              boxShadow: "0 0 16px rgb(117 203 186 / 0.55)",
            }}
          />
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="flex items-center gap-2 text-base font-extrabold">
              <Orbit className="h-4 w-4 text-green" aria-hidden="true" />
              Orb Walk-In
            </h2>
            <p className="truncate text-xs text-muted">
              {listing.title}
              {listing.orb.capturedOn ? ` · captured ${formatDate(listing.orb.capturedOn)}` : ""}
            </p>
          </div>

          {/* Viewport toggle */}
          <div
            role="group"
            aria-label="Preview viewport"
            className="flex items-center rounded-lg border border-line bg-surface-sunken p-0.5"
          >
            <button
              type="button"
              aria-pressed={!mobileViewport}
              onClick={() => setMobileViewport(false)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-bold transition-colors ${
                !mobileViewport ? "bg-green text-white" : "text-muted hover:text-ink"
              }`}
            >
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              Full
            </button>
            <button
              type="button"
              aria-pressed={mobileViewport}
              onClick={() => setMobileViewport(true)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-bold transition-colors ${
                mobileViewport ? "bg-green text-white" : "text-muted hover:text-ink"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              Test on mobile
            </button>
          </div>

          <a
            href={listing.orb.tourUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-bold text-muted transition-colors hover:border-green-bright hover:text-green-ink"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">New tab</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line p-2 text-muted transition-colors hover:bg-green-soft hover:text-green-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">Close tour</span>
          </button>
        </header>

        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-ink/90 p-3 sm:p-5">
          <div
            className={
              mobileViewport
                ? "relative mx-auto aspect-[390/780] h-full max-h-[780px] w-[390px] max-w-full shrink-0 overflow-hidden rounded-[28px] border-[7px] border-ink bg-black shadow-2xl"
                : "relative h-full min-h-[320px] w-full overflow-hidden rounded-xl bg-black sm:aspect-video sm:h-auto"
            }
          >
            <iframe
              key={mobileViewport ? "mobile" : "full"}
              src={listing.orb.tourUrl}
              title={`Orb Walk-In virtual tour of ${listing.title}`}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin"
              className="h-full w-full border-0"
            />
            {mobileViewport ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1.5 h-1.5 w-20 -translate-x-1/2 rounded-full bg-white/35"
              />
            ) : null}
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2.5 text-xs text-muted sm:px-5">
          <span>
            Drag to look around · {listing.orb.rooms.length} spaces captured:{" "}
            {listing.orb.rooms.join(", ")}
          </span>
          <span className="font-semibold">
            A tour is not an inspection — confirm heat, water pressure and locks in person.
          </span>
        </footer>
      </div>
    </div>
  );
}
