"use client";

import {
  AlertTriangle,
  Bath, BedDouble, CalendarDays, CheckCircle2, Clock, Maximize2, Orbit,
  PawPrint, Ruler, Scale, Sofa, TramFront, Wallet, Wifi, WashingMachine,
} from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import type { Campus, ListingWithContext } from "@/types";
import {
  DATA_SOURCE_LABELS,
  formatCommute,
  formatDate,
  formatMiles,
  formatMoney,
  ROOM_TYPE_LABELS,
} from "@/lib/format";
import { Badge } from "./ui/Badge";
import { Drawer } from "./ui/Drawer";
import { SubwayLines } from "./ListingCard";

function Spec({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-line bg-surface-sunken px-2.5 py-2">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-green" />
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wide text-muted">{label}</p>
        <p className="text-sm font-semibold text-ink">{value}</p>
      </div>
    </div>
  );
}

function CostRow({
  label,
  value,
  note,
  emphasis,
}: {
  label: string;
  value: ReactNode;
  note?: string;
  emphasis?: boolean;
}) {
  return (
    <div
      className={[
        "flex items-baseline justify-between gap-4 py-2",
        emphasis ? "border-t-2 border-ink font-extrabold" : "border-t border-line",
      ].join(" ")}
    >
      <span className="text-sm">
        {label}
        {note ? <span className="block text-xs font-normal text-muted">{note}</span> : null}
      </span>
      <span className={emphasis ? "text-lg" : "text-sm font-semibold"}>{value}</span>
    </div>
  );
}

export interface ListingDetailDrawerProps {
  row: ListingWithContext | null;
  campus: Campus | null;
  open: boolean;
  onClose: () => void;
  onOpenOrb: () => void;
}

export function ListingDetailDrawer({
  row,
  campus,
  open,
  onClose,
  onOpenOrb,
}: ListingDetailDrawerProps) {
  if (!row) return null;

  const { listing, commuteMinutes, distanceMiles, trueMonthlyCost } = row;
  const { moveIn, utilities, specs, connectivity, eligibility } = listing;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={listing.title}
      description={`${ROOM_TYPE_LABELS[listing.roomType]} · ${listing.neighborhood}, ${listing.borough} · ${listing.addressLine}`}
      widthClassName="sm:max-w-2xl"
      footer={
        listing.orb.available ? (
          <button
            type="button"
            onClick={onOpenOrb}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-green px-5 py-3.5 text-base font-extrabold text-white shadow-sm transition-colors hover:bg-green-deep"
          >
            <Orbit className="h-5 w-5" aria-hidden="true" />
            Take the Orb Walk-In tour
            <span className="font-semibold opacity-80">
              {listing.orb.durationMinutes} min · no travel
            </span>
          </button>
        ) : (
          <p className="flex items-center gap-2 text-sm text-muted">
            <AlertTriangle className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            No Orb Walk-In for this unit yet. Ask the landlord for a video walkthrough before you
            travel.
          </p>
        )
      }
    >
      {/* Headline numbers */}
      <section className="rounded-xl border border-line bg-surface-sunken p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
              Monthly rent
            </p>
            {listing.price === null ? (
              <>
                <p className="text-2xl font-extrabold text-gold-ink">Price Not Listed</p>
                <p className="mt-0.5 text-xs text-muted">{listing.priceNote}</p>
              </>
            ) : (
              <p className="text-3xl font-extrabold leading-none">
                {formatMoney(listing.price)}
                <span className="text-base font-semibold text-muted">/mo</span>
              </p>
            )}
          </div>

          {campus && commuteMinutes !== null ? (
            <div className="text-right">
              <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
                To {campus.shortName}
              </p>
              <p className="inline-flex items-center gap-1.5 text-lg font-extrabold">
                <TramFront className="h-4 w-4 text-green" aria-hidden="true" />
                {formatCommute(commuteMinutes)}
              </p>
              <p className="text-xs text-muted">{formatMiles(distanceMiles)} away · estimate</p>
            </div>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <Badge tone="green">{DATA_SOURCE_LABELS[listing.dataSource]}</Badge>
          <Badge tone="neutral" icon={CheckCircle2}>
            Verified {formatDate(listing.lastVerified)}
          </Badge>
          {connectivity.bigAppleConnect ? (
            <Badge tone="navy" icon={Wifi}>
              Big Apple Connect zone
            </Badge>
          ) : null}
          {eligibility.nychaOrHpd ? <Badge tone="navy">NYCHA / HPD regulated</Badge> : null}
        </div>
      </section>

      <p className="mt-4 text-sm leading-relaxed text-ink">{listing.description}</p>

      {/* Full monthly + upfront cost breakdown */}
      <section className="mt-6">
        <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-muted">
          <Wallet className="h-4 w-4" aria-hidden="true" />
          What you actually pay
        </h3>

        <div className="mt-2 rounded-xl border border-line p-3.5">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">Every month</p>
          <CostRow label="Rent" value={formatMoney(listing.price)} />
          <CostRow
            label="Utilities"
            note={utilities.note}
            value={
              utilities.included
                ? "Included"
                : utilities.estimatedMonthly !== null
                  ? `+${formatMoney(utilities.estimatedMonthly)} est.`
                  : "Not disclosed"
            }
          />
          <CostRow
            label="True monthly cost"
            value={formatMoney(trueMonthlyCost, "Unknown")}
            emphasis
          />

          <p className="mt-4 text-xs font-bold uppercase tracking-wide text-muted">
            Before you get keys
          </p>
          <CostRow
            label="First month"
            value={moveIn.firstMonthRequired ? formatMoney(listing.price) : "Not required"}
          />
          {moveIn.lastMonthRequired ? (
            <CostRow label="Last month" value={formatMoney(listing.price)} />
          ) : null}
          <CostRow
            label="Security deposit"
            note="New York caps this at one month's rent."
            value={formatMoney(moveIn.securityDeposit, "Not disclosed")}
          />
          <CostRow
            label="Broker fee"
            value={
              moveIn.noBrokerFee ? (
                <span className="text-green-ink">No broker fee</span>
              ) : (
                formatMoney(moveIn.brokerFee, "Not disclosed")
              )
            }
          />
          <CostRow
            label="Application fee"
            note="Capped at $20 in New York State, background check included."
            value={
              moveIn.applicationFee === 0
                ? "None"
                : formatMoney(moveIn.applicationFee, "Not disclosed")
            }
          />
          <CostRow
            label="Total due at move-in"
            value={formatMoney(moveIn.estimatedTotal, "Not disclosed")}
            emphasis
          />
        </div>
      </section>

      {/* Unit specs */}
      <section className="mt-6">
        <h3 className="text-sm font-extrabold uppercase tracking-wide text-muted">Unit details</h3>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Spec
            icon={BedDouble}
            label="Bedrooms"
            value={specs.bedrooms === 0 ? "Studio" : `${specs.bedrooms}`}
          />
          <Spec icon={Bath} label="Bathrooms" value={`${specs.bathrooms}`} />
          <Spec
            icon={Ruler}
            label="Size"
            value={specs.squareFeet !== null ? `${specs.squareFeet} sq ft` : "Not listed"}
          />
          <Spec
            icon={Sofa}
            label="Furnished"
            value={specs.furnished ? "Yes" : "No"}
          />
          <Spec icon={WashingMachine} label="Laundry" value={specs.laundry} />
          <Spec icon={Maximize2} label="Floor" value={specs.floor} />
          <Spec
            icon={Clock}
            label="Lease"
            value={`${specs.leaseLengthMonths} months`}
          />
          <Spec icon={CalendarDays} label="Available" value={formatDate(specs.availableFrom)} />
          <Spec icon={PawPrint} label="Pets" value={specs.petsAllowed ? "Allowed" : "Not allowed"} />
        </div>
        {specs.sharedWith !== null ? (
          <p className="mt-2 text-sm text-muted">
            Shared with {specs.sharedWith} other {specs.sharedWith === 1 ? "tenant" : "tenants"}.
          </p>
        ) : null}
      </section>

      {/* Connectivity + neighbourhood */}
      <section className="mt-6">
        <h3 className="text-sm font-extrabold uppercase tracking-wide text-muted">
          Getting there &amp; getting online
        </h3>
        <div className="mt-2 space-y-2.5 rounded-xl border border-line p-3.5">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <SubwayLines lines={connectivity.transit.lines} />
            <span className="font-semibold">{connectivity.transit.station}</span>
            <span className="text-muted">
              · {connectivity.transit.walkMinutes} min walk from the door
            </span>
          </p>
          <p className="flex items-start gap-2 text-sm text-ink">
            <Wifi className="mt-0.5 h-4 w-4 shrink-0 text-green" aria-hidden="true" />
            {connectivity.broadbandNote}
          </p>
          <ul className="space-y-1.5 pt-1">
            {listing.neighborhoodNotes.map((note) => (
              <li key={note} className="flex items-start gap-2 text-sm text-muted">
                <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green" />
                {note}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Eligibility */}
      {eligibility.incomeCapAnnual !== null || eligibility.nychaOrHpd || eligibility.voucherFriendly ? (
        <section className="mt-6">
          <h3 className="text-sm font-extrabold uppercase tracking-wide text-muted">
            Eligibility
          </h3>
          <div className="mt-2 rounded-xl border border-line bg-surface-sunken p-3.5 text-sm">
            {eligibility.incomeCapAnnual !== null ? (
              <p className="font-semibold text-ink">
                Income cap: {formatMoney(eligibility.incomeCapAnnual)} / year
              </p>
            ) : null}
            <p className="mt-1 text-muted">{eligibility.notes}</p>
            {eligibility.voucherFriendly ? (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-green-ink">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Accepts housing vouchers
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Tenant rights */}
      <section className="mt-6">
        <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-muted">
          <Scale className="h-4 w-4" aria-hidden="true" />
          Know your rights before you sign
        </h3>
        <ul className="mt-2 space-y-2">
          {listing.tenantRightsTips.map((tip) => (
            <li
              key={tip}
              className="flex items-start gap-2.5 rounded-xl border border-navy-soft bg-navy-soft/60 p-3 text-sm leading-relaxed text-navy"
            >
              <Scale className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {tip}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">
          General information, not legal advice. For free help, call 311 and ask for the Tenant
          Helpline.
        </p>
      </section>
    </Drawer>
  );
}
