import type { SupportProfile, SupportResource } from "@/types";
import { getCampus } from "./campuses";

/**
 * Resources every student sees, regardless of whether they filled anything in.
 * The optional profile only ever ADDS to this list — it never removes from it.
 */
export const BASELINE_RESOURCES: SupportResource[] = [
  {
    id: "right-to-counsel",
    title: "Free legal help if you face eviction",
    body: "NYC's Right to Counsel gives income-eligible tenants a free lawyer in Housing Court. Call 311 and ask for the Tenant Helpline before you respond to any court papers.",
    tone: "rights",
  },
  {
    id: "source-of-income",
    title: "A landlord cannot refuse your voucher",
    body: "Source-of-income discrimination is illegal in New York City. That covers CityFHEPS, Section 8, HRA assistance and student aid. Report it to the Commission on Human Rights.",
    tone: "rights",
  },
  {
    id: "deposit-cap",
    title: "Your deposit is capped at one month",
    body: "The Housing Stability and Tenant Protection Act caps security deposits at one month's rent and requires return within 14 days of move-out.",
    tone: "money",
  },
];

/**
 * Builds the extra resource cards a student's optional answers unlock.
 *
 * Contract with the UI: this function is purely additive and never touches the
 * listing set. Nothing here can hide a listing, reorder results, or change a
 * price. The profile exists to surface help, not to gate access.
 */
export function resourcesForProfile(profile: SupportProfile): SupportResource[] {
  const extra: SupportResource[] = [];

  if (profile.incomeBracket === "under-20k" || profile.incomeBracket === "20k-40k") {
    extra.push({
      id: "housing-connect",
      title: "You likely qualify for NYC Housing Connect",
      body: "At your income band, most affordable-housing lotteries on Housing Connect are open to you, and several listings here are drawn from NYCHA and HPD stock. Applying is always free.",
      tone: "money",
    });
    extra.push({
      id: "cuny-emergency",
      title: "CUNY emergency housing grants",
      body: "Every CUNY campus holds an emergency fund for students facing housing instability. Awards are usually one-time and do not need to be repaid. Ask Student Affairs by name.",
      tone: "campus",
    });
  }

  if (profile.incomeBracket === "40k-60k") {
    extra.push({
      id: "ami-bands",
      title: "Check the 80–130% AMI lotteries",
      body: "Your band is above many low-income caps but inside the middle-income lotteries, which are far less competitive. Filter for NYCHA / Subsidized to see what that looks like here.",
      tone: "money",
    });
  }

  if (profile.studentStatus === "international-visa") {
    extra.push({
      id: "visa-guarantor",
      title: "Renting without a US credit history",
      body: "Landlords often ask for 40x income or a US guarantor. You can offer prepaid rent, an institutional guarantor service, or a letter from your CUNY international student office instead. A landlord may not refuse you because of national origin or immigration status.",
      tone: "rights",
    });
  }

  if (
    profile.workStatus === "working-part-time" ||
    profile.workStatus === "working-full-time" ||
    profile.workStatus === "commuting-between-job-and-campus"
  ) {
    extra.push({
      id: "commute-cost",
      title: "Count the commute in your rent",
      body: "A $132 unlimited MetroCard is effectively part of your housing cost. A cheaper room two transfers away can cost more per month than a closer one. Sort by commute to compare honestly.",
      tone: "money",
    });
  }

  if (profile.workStatus === "commuting-between-job-and-campus") {
    extra.push({
      id: "fair-workweek",
      title: "Fair Workweek protects your schedule",
      body: "If you work retail or fast food in NYC, your employer must give 72 hours' notice of schedule changes and cannot force back-to-back closing and opening shifts. A predictable schedule makes a longer commute survivable.",
      tone: "rights",
    });
  }

  const campus = getCampus(profile.campusId);
  if (campus) {
    extra.push({
      id: "campus-office",
      title: `${campus.shortName} student support`,
      body: `${campus.name} runs a single-stop office for housing, food and transit help in ${campus.neighborhood}, ${campus.borough}. Listings below are measured from this campus.`,
      tone: "campus",
    });
  }

  extra.push({
    id: "big-apple-connect",
    title: "Big Apple Connect: free internet",
    body: "Residents of participating NYCHA developments get free high-speed internet and basic cable. Listings inside a coverage zone are tagged on their cards.",
    tone: "connectivity",
  });

  return extra;
}

/** True when the student has told us anything at all. */
export function isProfileEmpty(profile: SupportProfile): boolean {
  return (
    !profile.campusId &&
    !profile.workStatus &&
    !profile.incomeBracket &&
    !profile.studentStatus
  );
}
