"use client";

import {
  Banknote,
  BookUser,
  Briefcase,
  EyeOff,
  GraduationCap,
  Landmark,
  Lock,
  RotateCcw,
  Scale,
  Wifi,
} from "lucide-react";
import type { ComponentType } from "react";
import { CAMPUSES } from "@/data/campuses";
import { BASELINE_RESOURCES, isProfileEmpty, resourcesForProfile } from "@/data/resources";
import type {
  CampusId,
  IncomeBracket,
  StudentStatus,
  SupportProfile,
  SupportResource,
  WorkStatus,
} from "@/types";
import { Drawer } from "./ui/Drawer";

const WORK_STATUS_OPTIONS: Array<{ value: WorkStatus; label: string }> = [
  { value: "full-time-student", label: "Full-time student, not working" },
  { value: "working-part-time", label: "Working part-time" },
  { value: "working-full-time", label: "Working full-time" },
  { value: "commuting-between-job-and-campus", label: "Commuting between a job and campus" },
  { value: "seeking-work", label: "Looking for work" },
];

const INCOME_OPTIONS: Array<{ value: IncomeBracket; label: string }> = [
  { value: "under-20k", label: "Under $20,000 / year" },
  { value: "20k-40k", label: "$20,000 – $40,000 / year" },
  { value: "40k-60k", label: "$40,000 – $60,000 / year" },
  { value: "60k-plus", label: "Over $60,000 / year" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
];

const STUDENT_STATUS_OPTIONS: Array<{ value: StudentStatus; label: string }> = [
  { value: "local-undergrad", label: "Local undergraduate" },
  { value: "international-visa", label: "International / visa student" },
  { value: "grad-student", label: "Graduate student" },
  { value: "transfer-student", label: "Transfer student" },
  { value: "returning-adult-learner", label: "Returning adult learner" },
];

const RESOURCE_ICONS: Record<SupportResource["tone"], ComponentType<{ className?: string }>> = {
  rights: Scale,
  money: Banknote,
  connectivity: Wifi,
  campus: Landmark,
};

const RESOURCE_TONE_CLASSES: Record<SupportResource["tone"], string> = {
  rights: "bg-navy-soft text-navy",
  money: "bg-gold-soft text-gold-ink",
  connectivity: "bg-green-soft text-green-ink",
  campus: "bg-green-soft text-green-ink",
};

interface SelectFieldProps<T extends string> {
  label: string;
  hint: string;
  icon: ComponentType<{ className?: string }>;
  value: T | null;
  options: Array<{ value: T; label: string }>;
  placeholder: string;
  onChange: (value: T | null) => void;
}

function SelectField<T extends string>({
  label,
  hint,
  icon: Icon,
  value,
  options,
  placeholder,
  onChange,
}: SelectFieldProps<T>) {
  return (
    <label className="block">
      <span className="flex items-center gap-2 text-sm font-bold text-ink">
        <Icon className="h-4 w-4 text-green" />
        {label}
        <span className="rounded-full bg-surface-sunken px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted">
          Optional
        </span>
      </span>
      <span className="mt-0.5 block text-xs text-muted">{hint}</span>
      <select
        value={value ?? ""}
        onChange={(event) => onChange((event.target.value || null) as T | null)}
        className="mt-2 w-full rounded-lg border border-line bg-surface-sunken px-3 py-2.5 text-sm text-ink"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export interface SupportProfileDrawerProps {
  open: boolean;
  onClose: () => void;
  profile: SupportProfile;
  onChange: (profile: SupportProfile) => void;
  onReset: () => void;
}

/**
 * The optional Student Support Profile.
 *
 * Everything here is opt-in and nothing is persisted: the state lives in React
 * memory for this tab only, and the drawer says so in plain language. Answers
 * surface extra resources and annotate cards — they never filter the catalog.
 */
export function SupportProfileDrawer({
  open,
  onClose,
  profile,
  onChange,
  onReset,
}: SupportProfileDrawerProps) {
  const empty = isProfileEmpty(profile);
  const resources = [...resourcesForProfile(profile), ...BASELINE_RESOURCES];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Student Support Profile"
      description="Four optional questions. Skip any or all of them — the listings you see do not change."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onReset}
            disabled={empty}
            className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-semibold text-muted transition-colors enabled:hover:border-green-bright enabled:hover:text-green-ink disabled:opacity-45"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Clear my answers
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-green px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-green-deep"
          >
            Done
          </button>
        </div>
      }
    >
      {/* The transparency notice comes before the first field, not after. */}
      <section className="rounded-xl border-2 border-green bg-green-soft p-4">
        <h3 className="flex items-center gap-2 text-sm font-extrabold text-green-ink">
          <Lock className="h-4 w-4" aria-hidden="true" />
          What happens to these answers
        </h3>
        <ul className="mt-2 space-y-1.5 text-sm text-green-ink">
          <li className="flex gap-2">
            <EyeOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Never stored.</strong> They stay in this browser tab, in memory only. No
              account, no cookie, no database. Closing the tab erases them.
            </span>
          </li>
          <li className="flex gap-2">
            <Scale className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Never used to hide or restrict listings.</strong> Your income or visa status
              cannot remove a single result. The catalog you see is the same one everybody sees.
            </span>
          </li>
          <li className="flex gap-2">
            <Landmark className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Used only to surface help:</strong> CUNY and NYC tenant-rights resources, Big
              Apple Connect digital-equity zones, and subsidised housing you may be eligible for.
            </span>
          </li>
        </ul>
      </section>

      <div className="mt-6 space-y-5">
        <SelectField
          label="Target CUNY campus"
          hint="Sets the campus listings are measured from. You can change it any time in the filter bar."
          icon={GraduationCap}
          value={profile.campusId}
          placeholder="No campus selected"
          options={CAMPUSES.map((campus) => ({
            value: campus.id as CampusId,
            label: `${campus.shortName} — ${campus.neighborhood}, ${campus.borough}`,
          }))}
          onChange={(campusId) => onChange({ ...profile, campusId })}
        />

        <SelectField
          label="Work / commute status"
          hint="Helps us show commute cost and schedule-protection rights that apply to you."
          icon={Briefcase}
          value={profile.workStatus}
          placeholder="Not specified"
          options={WORK_STATUS_OPTIONS}
          onChange={(workStatus) => onChange({ ...profile, workStatus })}
        />

        <SelectField
          label="Household income bracket"
          hint="Used only to surface affordable rent caps and NYCHA / HPD eligibility you might qualify for."
          icon={Banknote}
          value={profile.incomeBracket}
          placeholder="Not specified"
          options={INCOME_OPTIONS}
          onChange={(incomeBracket) => onChange({ ...profile, incomeBracket })}
        />

        <SelectField
          label="Student status"
          hint="International students face different guarantor rules — we will show those protections."
          icon={BookUser}
          value={profile.studentStatus}
          placeholder="Not specified"
          options={STUDENT_STATUS_OPTIONS}
          onChange={(studentStatus) => onChange({ ...profile, studentStatus })}
        />
      </div>

      <section className="mt-8" aria-live="polite">
        <h3 className="text-sm font-extrabold uppercase tracking-wide text-muted">
          {empty ? "Resources for every CUNY student" : "Resources your answers surfaced"}
        </h3>
        <ul className="mt-3 space-y-2.5">
          {resources.map((resource) => {
            const Icon = RESOURCE_ICONS[resource.tone];
            return (
              <li
                key={resource.id}
                className="flex gap-3 rounded-xl border border-line bg-surface-sunken p-3.5"
              >
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${RESOURCE_TONE_CLASSES[resource.tone]}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{resource.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">{resource.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </Drawer>
  );
}
