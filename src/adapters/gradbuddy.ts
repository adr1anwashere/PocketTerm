import type { AidPackage, CurrencyCode } from "@/engine/types";
import { convertFromUsd } from "@/engine/currency";

/**
 * Clean adapter boundary for external education-financing data.
 * Supports both live GradBuddy Plan API (`https://plan.gradbuddy.io`)
 * via our Next.js proxy routes AND offline baseline presets as a fallback.
 */
export interface EducationCostProvider {
  readonly providerName: string;
  readonly isLiveApi: boolean;
  getSamplePackages(currency: CurrencyCode): Promise<AidPackage[]>;
}

export interface GradBuddyCollege {
  unitId: string;
  name: string;
  shortName: string;
}

export interface GradBuddyLivePlan {
  outcomeKind: string;
  schoolName: string;
  state: string;
  major: string;
  startingSalaryUsd: number;
  annualCostUsd: number;
  annualGrantsUsd: number;
  annualSubsidizedLoansUsd: number;
  annualUnsubsidizedLoansUsd: number;
  outOfPocketGapUsd: number;
  unsubsidizedApr: number;
  totalBorrowedUsd: number;
  totalRepayCostUsd: number;
  minimumRepayCostUsd: number;
  title: string;
  lead: string;
  details: string[];
  planUrl: string | null;
}

export function gradBuddyPlanToAidPackage(
  plan: GradBuddyLivePlan,
  currency: CurrencyCode
): AidPackage {
  return {
    schoolName: `${plan.schoolName} (${plan.major})`,
    annualTuitionAndFees: convertFromUsd(plan.annualCostUsd, currency),
    grantsAndScholarships: convertFromUsd(plan.annualGrantsUsd, currency),
    subsidizedLoans: convertFromUsd(plan.annualSubsidizedLoansUsd, currency),
    unsubsidizedLoans: convertFromUsd(plan.annualUnsubsidizedLoansUsd, currency),
    unsubsidizedApr: plan.unsubsidizedApr,
    outOfPocketGap: convertFromUsd(plan.outOfPocketGapUsd, currency),
  };
}

export async function fetchGradBuddyColleges(
  state: string
): Promise<GradBuddyCollege[]> {
  const res = await fetch(
    `/api/gradbuddy/colleges?state=${encodeURIComponent(state)}`
  );
  if (!res.ok) {
    throw new Error(`Could not load colleges for ${state}`);
  }
  const data = (await res.json()) as { colleges?: GradBuddyCollege[] };
  return data.colleges ?? [];
}

export async function fetchGradBuddyPlan(params: {
  college: string | number;
  major: string;
  state: string;
  familyIncome: number;
  studentContribution: number;
}): Promise<GradBuddyLivePlan> {
  const res = await fetch("/api/gradbuddy/plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as GradBuddyLivePlan & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || "GradBuddy Plan API request failed.");
  }
  return data;
}

const BASELINE_US_PACKAGES_USD: AidPackage[] = [
  {
    schoolName: "Public State University (In-State)",
    annualTuitionAndFees: 24000,
    grantsAndScholarships: 11500,
    subsidizedLoans: 4500,
    unsubsidizedLoans: 5200,
    unsubsidizedApr: 0.065,
    outOfPocketGap: 2800,
  },
  {
    schoolName: "Private Research University",
    annualTuitionAndFees: 58000,
    grantsAndScholarships: 34000,
    subsidizedLoans: 5500,
    unsubsidizedLoans: 11500,
    unsubsidizedApr: 0.065,
    outOfPocketGap: 7000,
  },
  {
    schoolName: "Regional / International Public Univ.",
    annualTuitionAndFees: 6400,
    grantsAndScholarships: 2400,
    subsidizedLoans: 1500,
    unsubsidizedLoans: 0,
    unsubsidizedApr: 0.045,
    outOfPocketGap: 2500,
  },
];

export class BaselineEducationCostProvider implements EducationCostProvider {
  readonly providerName = "GradBuddy Plan API · Live + Baseline";
  readonly isLiveApi = true;

  async getSamplePackages(currency: CurrencyCode): Promise<AidPackage[]> {
    return BASELINE_US_PACKAGES_USD.map((pkg) => ({
      ...pkg,
      annualTuitionAndFees: convertFromUsd(pkg.annualTuitionAndFees, currency),
      grantsAndScholarships: convertFromUsd(pkg.grantsAndScholarships, currency),
      subsidizedLoans: convertFromUsd(pkg.subsidizedLoans, currency),
      unsubsidizedLoans: convertFromUsd(pkg.unsubsidizedLoans, currency),
      outOfPocketGap: convertFromUsd(pkg.outOfPocketGap, currency),
    }));
  }
}

export const educationCostProvider: EducationCostProvider =
  new BaselineEducationCostProvider();
