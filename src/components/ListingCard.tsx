"use client";

import Image from "next/image";
import {
  AlertTriangle,
  BadgeCheck,
  Database,
  KeyRound,
  Landmark,
  MapPin,
  Orbit,
  TramFront,
  Wifi,
  Zap,
} from "lucide-react";
import type { DataSource, ListingWithContext } from "@/types";
import {
  DATA_SOURCE_LABELS,
  formatCommute,
  formatMiles,
  formatMoney,
  ROOM_TYPE_LABELS,
  subwayLineColor,
  subwayLineTextColor,
} from "@/lib/format";
import { Badge, type BadgeTone } from "./ui/Badge";

const SOURCE_TONE: Record<DataSource, BadgeTone> = {
  "verified-catalog": "green",
  "nyc-open-data": "navy",
  nycha: "navy",
  "community-partner": "green",
};

const SOURCE_ICON: Record<DataSource, typeof Database> = {
  "verified-catalog": BadgeCheck,
  "nyc-open-data": Database,
  nycha: Landmark,
  "community-partner": BadgeCheck,
};

/** Subway bullets, drawn in MTA line colours. */
export function SubwayLines({ lines }: { lines: string[] }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Subway lines ${lines.join(", ")}`}>
      {lines.map((line) => (
        <span
          key={line}
          aria-hidden="true"
          className="grid h-[17px] w-[17px] place-items-center rounded-full text-[10px] font-extrabold"
          style={{ backgroundColor: subwayLineColor(line), color: subwayLineTextColor(line) }}
        >
          {line}
        </span>
      ))}
    </span>
  );
}

export interface ListingCardProps {
  row: ListingWithContext;
  selected: boolean;
  campusShortName: string | null;
  maxBudget: number | null;
  onSelect: () => void;
  onOpenOrb: () => void;
}

export function ListingCard({
  row,
  selected,
  campusShortName,
  maxBudget,
  onSelect,
  onOpenOrb,
}: ListingCardProps) {
  const { listing, distanceMiles, commuteMinutes, overBudget, trueMonthlyCost } = row;
  const SourceIcon = SOURCE_ICON[listing.dataSource];

  // Roughly 45 minutes each way is where a commute starts eating the day. A
  // cheap room an hour out is not actually cheap, so say so on the card.
  const longCommute = commuteMinutes !== null && commuteMinutes >= 45;

  // The rent passed the budget filter but rent + utilities does not. That gap
  // is the single most useful thing this card can tell a student.
  const utilitiesPushOverBudget =
    overBudget && maxBudget !== null && listing.price !== null && listing.price <= maxBudget;

  return (
    <article
      id={`listing-card-${listing.id}`}
      aria-current={selected ? "true" : undefined}
      className={[
        "relative scroll-mt-4 rounded-[14px] border bg-surface p-3 transition-all",
        selected
          ? "border-green shadow-[inset_3px_0_0_var(--color-green),0_4px_18px_rgb(24_56_47/0.1)]"
          : "border-line hover:border-green-bright hover:shadow-sm",
      ].join(" ")}
    >
      <div className="flex gap-3">
        <div className="relative h-[104px] w-[108px] shrink-0 overflow-hidden rounded-[10px] bg-surface-sunken sm:h-[116px] sm:w-[128px]">
          <Image
            src={listing.thumbnailUrl}
            alt={listing.thumbnailAlt}
            fill
            sizes="128px"
            className="object-cover"
          />
          {listing.orb.available ? (
            <span className="absolute inset-x-1 bottom-1 inline-flex items-center justify-center gap-1 rounded-md bg-green/95 px-1.5 py-1 text-[10px] font-extrabold text-white">
              <Orbit className="h-3 w-3" aria-hidden="true" />
              ORB WALK-IN
            </span>
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] font-bold leading-snug text-ink">
              {/* Stretched hit area: the whole card activates this button. */}
              <button
                type="button"
                onClick={onSelect}
                className="text-left after:absolute after:inset-0 after:content-['']"
              >
                {listing.title}
              </button>
            </h3>

            <div className="shrink-0 text-right">
              {listing.price === null ? (
                <Badge tone="gold" icon={AlertTriangle}>
                  Price Not Listed
                </Badge>
              ) : (
                <>
                  <p className="text-[19px] font-extrabold leading-none text-ink">
                    {formatMoney(listing.price)}
                  </p>
                  <p className="text-[11px] text-muted">per month</p>
                </>
              )}
            </div>
          </div>

          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
            <span className="font-semibold text-green-ink">
              {ROOM_TYPE_LABELS[listing.roomType]}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              {listing.neighborhood}, {listing.borough}
            </span>
          </p>

          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <SubwayLines lines={listing.connectivity.transit.lines} />
            {campusShortName && commuteMinutes !== null ? (
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  longCommute ? "text-gold-ink" : "text-ink"
                }`}
              >
                <TramFront
                  className={`h-3.5 w-3.5 ${longCommute ? "text-gold" : "text-green"}`}
                  aria-hidden="true"
                />
                {formatCommute(commuteMinutes)} to {campusShortName}
                <span className="font-normal text-muted">({formatMiles(distanceMiles)})</span>
                {longCommute ? (
                  <span className="font-bold">· long commute</span>
                ) : null}
              </span>
            ) : (
              <span className="text-muted">
                {listing.connectivity.transit.walkMinutes} min walk to{" "}
                {listing.connectivity.transit.station}
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Upfront cost breakdown — the part listings usually bury. */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-line pt-2.5">
        <Badge
          tone={listing.utilities.included ? "green" : "neutral"}
          icon={Zap}
          srPrefix="Utilities:"
        >
          {listing.utilities.included
            ? "Utilities Included"
            : listing.utilities.estimatedMonthly !== null
              ? `+~${formatMoney(listing.utilities.estimatedMonthly)}/mo est.`
              : "Utilities not disclosed"}
        </Badge>

        <Badge
          tone={listing.moveIn.noBrokerFee ? "green" : "gold"}
          icon={KeyRound}
          srPrefix="Move-in costs:"
        >
          {listing.moveIn.summary}
        </Badge>

        {listing.connectivity.bigAppleConnect ? (
          <Badge tone="navy" icon={Wifi}>
            Big Apple Connect
          </Badge>
        ) : null}

        <Badge tone={SOURCE_TONE[listing.dataSource]} icon={SourceIcon} srPrefix="Data source:">
          {DATA_SOURCE_LABELS[listing.dataSource]}
        </Badge>
      </div>

      {utilitiesPushOverBudget && trueMonthlyCost !== null ? (
        <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-gold-soft px-2.5 py-1.5 text-[12px] font-semibold text-gold-ink">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Rent fits your budget, but {formatMoney(trueMonthlyCost)}/mo with utilities does not.
        </p>
      ) : null}

      {row.profileHighlights.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {row.profileHighlights.map((highlight) => (
            <li
              key={highlight}
              className="rounded-full bg-green-soft px-2 py-0.5 text-[11px] font-semibold text-green-ink"
            >
              {highlight}
            </li>
          ))}
        </ul>
      ) : null}

      {listing.orb.available ? (
        <div className="relative z-10 mt-2.5">
          <button
            type="button"
            onClick={onOpenOrb}
            className="inline-flex items-center gap-1.5 rounded-lg border border-green bg-green-soft px-3 py-1.5 text-xs font-extrabold text-green-ink transition-colors hover:bg-green hover:text-white"
          >
            <Orbit className="h-3.5 w-3.5" aria-hidden="true" />
            Orb Walk-In · {listing.orb.durationMinutes} min tour
          </button>
        </div>
      ) : null}
    </article>
  );
}
