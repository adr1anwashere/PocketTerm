import type { AidPackage, CurrencyCode } from "@/engine/types";
import { convertFromUsd } from "@/engine/currency";

/**
 * Clean adapter boundary for external education-financing data.
 * Works 100% offline with realistic baseline presets and is ready
 * to wire directly into the live GradBuddy API once credentials are configured.
 */
export interface EducationCostProvider {
  readonly providerName: string;
  readonly isLiveApi: boolean;
  getSamplePackages(currency: CurrencyCode): Promise<AidPackage[]>;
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
  readonly providerName = "PocketTerm Baseline (GradBuddy API Ready)";
  readonly isLiveApi = false;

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
