/**
 * PocketTerm Core Domain Types
 * Pure TypeScript — zero React, DOM, or network dependencies.
 */

export type CurrencyCode = "USD" | "SGD" | "EUR" | "IDR";

export type RunwayStatus = "on_track" | "tight" | "at_risk";

export type BuyVerdict = "fits" | "tight" | "hurt" | "exceeds";

export interface FixedCost {
  id: string;
  name: string;
  /** Amount in active currency */
  amount: number;
}

export interface UpcomingSpike {
  id: string;
  name: string;
  /** Amount in active currency */
  amount: number;
  /** Target week of month (1..4) */
  week: 1 | 2 | 3 | 4;
}

export interface BudgetCategory {
  id: string;
  name: string;
  /** Minimum protected floor in active currency */
  minFloor: number;
  /** Relative priority weight (1..5) */
  priorityWeight: 1 | 2 | 3 | 4 | 5;
  /** Amount already spent this month in active currency */
  spentSoFar: number;
}

export interface MonthlyProfile {
  currency: CurrencyCode;
  monthlyAllowance: number;
  partTimeMonthlyIncome: number;
  /** Current day of the month (1..daysInMonth) */
  currentDayOfMonth: number;
  daysInMonth: number;
  /** Total discretionary spend logged so far this month */
  spentSoFar: number;
  fixedCosts: FixedCost[];
  upcomingSpikes: UpcomingSpike[];
  categories: BudgetCategory[];
}

export interface CategoryAllocation {
  id: string;
  name: string;
  allocated: number;
  percentage: number;
}

export interface OptimizerResult {
  totalIncome: number;
  totalFixedCosts: number;
  totalUpcomingSpikes: number;
  remainingDisposable: number;
  remainingDays: number;
  safeToSpendToday: number;
  safeToSpendThisWeek: number;
  projectedMonthEndBuffer: number;
  paceDiffDays: number;
  status: RunwayStatus;
  allocations: CategoryAllocation[];
  weeklyBurnPace: {
    labels: string[];
    actual: number[];
    ideal: number[];
  };
}

export interface SemesterEvent {
  id: string;
  name: string;
  /** Academic week number (1..16) */
  week: number;
  /** Positive for inflows (aid/scholarships), negative for outflows (tuition/books) */
  amount: number;
  active: boolean;
}

export interface RunwayResult {
  weeklyBalances: number[];
  crunchWeeks: number[];
  minBalance: number;
  recommendedMonthlySinkingFund: number;
  status: RunwayStatus;
}

export interface AidPackage {
  schoolName: string;
  annualTuitionAndFees: number;
  grantsAndScholarships: number;
  subsidizedLoans: number;
  unsubsidizedLoans: number;
  unsubsidizedApr: number; // e.g., 0.065 for 6.5%
  outOfPocketGap: number;
}

export interface ShockEvent {
  id: string;
  name: string;
  /** One-time cost in active currency */
  cost: number;
  /** Probability of occurring at least once during the semester (0..1) */
  semesterProbability: number;
  active: boolean;
}

export interface MonteCarloConfig {
  startingBalance: number;
  monthlyNetDrift: number;
  monthlyStdDev: number;
  months: number;
  runs: number;
  seed: number;
  shocks: ShockEvent[];
}

export interface MonteCarloResult {
  runs: number;
  survivalProbability: number; // 0..100
  p10: number[];
  p25: number[];
  p50: number[];
  p75: number[];
  p90: number[];
}

export interface StudentPersona {
  id: "us-undergrad" | "jakarta-student" | "exchange-student";
  name: string;
  subtitle: string;
  currency: CurrencyCode;
  monthlyProfile: MonthlyProfile;
  semesterEvents: SemesterEvent[];
  aidPackage: AidPackage;
  shocks: ShockEvent[];
}
