"use client";

import Image from "next/image";
import { ChevronRight, Orbit, TramFront, X } from "lucide-react";
import type { Campus, ListingWithContext } from "@/types";
import { formatCommute, formatMoney, ROOM_TYPE_LABELS } from "@/lib/format";
import { Badge } from "./ui/Badge";

export interface MobilePreviewSheetProps {
  row: ListingWithContext | null;
  campus: Campus | null;
  onOpenDetail: () => void;
  onClose: () => void;
}

/**
 * The bottom sheet a map pin opens on a phone.
 *
 * A phone screen is too small to lose the map to a full drawer on every tap,
 * so a pin gives a compact preview first and the full detail view on request.
 */
export function MobilePreviewSheet({
  row,
  campus,
  onOpenDetail,
  onClose,
}: MobilePreviewSheetProps) {
  if (!row) return null;

  const { listing, commuteMinutes } = row;

  return (
    <div
      role="dialog"
      aria-label={`Preview: ${listing.title}`}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface p-3 shadow-[0_-8px_28px_rgb(24_56_47/0.18)] motion-safe:animate-[sheet-up_200ms_ease-out] lg:hidden"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-2 top-2 rounded-lg p-1.5 text-muted transition-colors hover:bg-surface-sunken hover:text-ink"
      >
        <X className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only">Close preview</span>
      </button>

      <div className="flex gap-3 pr-8">
        <div className="relative h-[72px] w-[84px] shrink-0 overflow-hidden rounded-lg bg-surface-sunken">
          <Image
            src={listing.thumbnailUrl}
            alt={listing.thumbnailAlt}
            fill
            sizes="84px"
            className="object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{listing.title}</p>
          <p className="mt-0.5 flex items-baseline gap-2">
            {listing.price === null ? (
              <Badge tone="gold">Price Not Listed</Badge>
            ) : (
              <span className="text-lg font-extrabold leading-none">
                {formatMoney(listing.price)}
                <span className="text-xs font-semibold text-muted">/mo</span>
              </span>
            )}
            <span className="truncate text-xs text-muted">
              {ROOM_TYPE_LABELS[listing.roomType]}
            </span>
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
            {campus && commuteMinutes !== null ? (
              <span className="inline-flex items-center gap-1 font-semibold text-ink">
                <TramFront className="h-3.5 w-3.5 text-green" aria-hidden="true" />
                {formatCommute(commuteMinutes)} to {campus.shortName}
              </span>
            ) : (
              <span>{listing.neighborhood}</span>
            )}
            {listing.orb.available ? (
              <span className="inline-flex items-center gap-1 font-bold text-green-ink">
                <Orbit className="h-3 w-3" aria-hidden="true" />
                Orb tour
              </span>
            ) : null}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenDetail}
        className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-green px-4 py-3 text-sm font-extrabold text-white transition-colors hover:bg-green-deep"
      >
        See full costs &amp; rights
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>

      <style>{`@keyframes sheet-up { from { transform: translateY(100%) } to { transform: translateY(0) } }`}</style>
    </div>
  );
}
