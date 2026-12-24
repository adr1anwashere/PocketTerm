import { convertToUsd } from "./currency";
import type {
  BudgetCategory,
  BuyVerdict,
  CategoryAllocation,
  CurrencyCode,
  MonthlyProfile,
  OptimizerResult,
  RunwayStatus,
} from "./types";

/**
 * Single source of truth for Runway Status across Landing Preview & Optimizer.
 * Thresholds are evaluated in USD-equivalent base units so behavior is identical
 * across USD, SGD, EUR, and IDR:
 * - at_risk:  remaining <= 0  OR  projected month-end buffer <= 0
 *             OR  safeToSpendToday < $6/day  OR  behind pace by >= 4 days
 * - tight:    safeToSpendToday < $14/day  OR  behind pace by >= 2 days
 * - on_track: remaining > 0 AND buffer > 0 AND safeToSpendToday >= $14/day AND paceDiffDays > -2
 */
export function getRunwayStatus(params: {
  safeToSpendToday: number;
  remainingDisposable: number;
  projectedMonthEndBuffer: number;
  paceDiffDays: number;
  currency: CurrencyCode;
}): RunwayStatus {
  const safeUsd = convertToUsd(params.safeToSpendToday, params.currency);
  const remUsd = convertToUsd(params.remainingDisposable, params.currency);
  const bufUsd = convertToUsd(params.projectedMonthEndBuffer, params.currency);

  if (remUsd <= 0 || bufUsd <= 0 || safeUsd < 6 || params.paceDiffDays <= -4) {
    return "at_risk";
  }
  if (safeUsd < 14 || params.paceDiffDays <= -2) {
    return "tight";
  }
  return "on_track";
}

/**
 * Priority-weighted constraint allocation solver.
 *
 * Algorithm:
 * 1. If available pool <= 0, every category receives 0 (never NaN or negative).
 * 2. First satisfy each category's protected `minFloor`. If the pool is smaller than
 *    the sum of floors, scale floors proportionally so total allocated == pool.
 * 3. Distribute any remaining surplus across categories proportionally to `priorityWeight`.
 */
export function solveCategoryAllocations(
  availablePool: number,
  categories: BudgetCategory[]
): CategoryAllocation[] {
  if (categories.length === 0) return [];

  const pool = Math.max(0, availablePool);
  if (pool === 0) {
    return categories.map((c) => ({
      id: c.id,
      name: c.name,
      allocated: 0,
      percentage: 0,
    }));
  }

  const totalFloors = categories.reduce((sum, c) => sum + Math.max(0, c.minFloor), 0);

  if (totalFloors >= pool && totalFloors > 0) {
    return categories.map((c) => {
      const share = Math.max(0, c.minFloor) / totalFloors;
      const allocated = pool * share;
      return {
        id: c.id,
        name: c.name,
        allocated,
        percentage: Math.round(share * 100),
      };
    });
  }

  const surplus = pool - totalFloors;
  const totalWeight = categories.reduce((sum, c) => sum + Math.max(1, c.priorityWeight), 0);

  return categories.map((c) => {
    const floor = Math.max(0, c.minFloor);
    const weightShare = Math.max(1, c.priorityWeight) / totalWeight;
    const allocated = floor + surplus * weightShare;
    return {
      id: c.id,
      name: c.name,
      allocated,
      percentage: Math.round((allocated / pool) * 100),
    };
  });
}

/**
 * Compute full monthly Allowance & Safe-to-Spend optimization result:
 * - Dynamic daily & weekly safe-to-spend based on remaining days in month
 * - Week 1–4 burn pace curve vs. ideal linear runway
 * - Priority-weighted remaining category allocations
 * - Unified RunwayStatus
 */
export function optimizeMonthlyAllowance(profile: MonthlyProfile): OptimizerResult {
  const daysInMonth = Math.max(28, Math.min(31, Math.round(profile.daysInMonth)));
  const currentDay = Math.max(1, Math.min(daysInMonth, Math.round(profile.currentDayOfMonth)));
  // Always keep at least 1 remaining day so division by zero is impossible on the last day
  const remainingDays = Math.max(1, daysInMonth - currentDay);

  const totalIncome =
    Math.max(0, profile.monthlyAllowance) + Math.max(0, profile.partTimeMonthlyIncome);
  const totalFixedCosts = profile.fixedCosts.reduce(
    (sum, item) => sum + Math.max(0, item.amount),
    0
  );
  const totalUpcomingSpikes = profile.upcomingSpikes.reduce(
    (sum, item) => sum + Math.max(0, item.amount),
    0
  );
  const spentSoFar = Math.max(0, profile.spentSoFar);

  const remainingDisposable =
    totalIncome - totalFixedCosts - totalUpcomingSpikes - spentSoFar;
  const safeToSpendToday = remainingDisposable / remainingDays;
  const safeToSpendThisWeek = safeToSpendToday * Math.min(7, remainingDays);

  // Target emergency/buffer reserve equals ~20% of starting discretionary pool (capped cleanly)
  const startingDiscretionaryPool = Math.max(0, totalIncome - totalFixedCosts);
  const targetReserve = startingDiscretionaryPool * 0.19;
  const projectedMonthEndBuffer =
    remainingDisposable < 0
      ? remainingDisposable
      : Math.max(0, remainingDisposable - targetReserve);

  // Week 1–4 Burn Pace trajectory (Start, Wk 1, Wk 2, Wk 3, Wk 4)
  const startPool = Math.max(1, startingDiscretionaryPool);
  const w1 = startingDiscretionaryPool - spentSoFar * 0.58;
  const w2 = startingDiscretionaryPool - spentSoFar;
  const w3 = w2 - totalUpcomingSpikes * 0.6 - Math.max(0, remainingDisposable) * 0.45;
  const w4 =
    remainingDisposable > 0
      ? remainingDisposable * 0.15
      : remainingDisposable;

  const actual = [startingDiscretionaryPool, w1, w2, w3, w4];
  const ideal = [
    startingDiscretionaryPool,
    startingDiscretionaryPool * 0.75,
    startingDiscretionaryPool * 0.5,
    startingDiscretionaryPool * 0.25,
    0,
  ];

  // Pace difference in days relative to ideal linear burn at the midpoint
  const idealDailyBurn = startPool / daysInMonth;
  const paceDiffDays =
    startingDiscretionaryPool <= 0
      ? -daysInMonth
      : Math.round((w2 - ideal[2]!) / Math.max(0.01, idealDailyBurn));

  const status = getRunwayStatus({
    safeToSpendToday,
    remainingDisposable,
    projectedMonthEndBuffer,
    paceDiffDays,
    currency: profile.currency,
  });

  const allocations = solveCategoryAllocations(
    remainingDisposable,
    profile.categories
  );

  return {
    totalIncome,
    totalFixedCosts,
    totalUpcomingSpikes,
    remainingDisposable,
    remainingDays,
    safeToSpendToday,
    safeToSpendThisWeek,
    projectedMonthEndBuffer,
    paceDiffDays,
    status,
    allocations,
    weeklyBurnPace: {
      labels: ["Start", "Wk 1", "Wk 2", "Wk 3", "Wk 4"],
      actual,
      ideal,
    },
  };
}

export interface PurchaseEvaluation {
  verdict: BuyVerdict;
  oldSafePerDay: number;
  newSafePerDay: number;
  dailyDelta: number;
  remainingAfterPurchase: number;
}

/**
 * Evaluate a hypothetical purchase ("Can I buy this?") against the student's current month.
 * Thresholds (USD-equivalent base units):
 * - exceeds: purchaseAmount > remainingDisposable
 * - hurt:    newSafePerDay < $6/day  OR  purchase cuts daily room by >= 35%
 * - tight:   newSafePerDay < $14/day OR  purchase cuts daily room by >= 15%
 * - fits:    otherwise
 */
export function evaluatePurchase(params: {
  purchaseAmount: number;
  remainingDisposable: number;
  remainingDays: number;
  currency: CurrencyCode;
}): PurchaseEvaluation {
  const days = Math.max(1, params.remainingDays);
  const purchase = Math.max(0, params.purchaseAmount);
  const oldSafePerDay = params.remainingDisposable / days;
  const remainingAfterPurchase = params.remainingDisposable - purchase;
  const newSafePerDay = remainingAfterPurchase / days;
  const dailyDelta = oldSafePerDay - newSafePerDay;

  if (purchase > params.remainingDisposable) {
    return {
      verdict: "exceeds",
      oldSafePerDay,
      newSafePerDay,
      dailyDelta,
      remainingAfterPurchase,
    };
  }

  const newSafeUsd = convertToUsd(newSafePerDay, params.currency);
  const cutRatio = oldSafePerDay > 0 ? dailyDelta / oldSafePerDay : 1;

  let verdict: BuyVerdict = "fits";
  if (newSafeUsd < 6 || cutRatio >= 0.35) {
    verdict = "hurt";
  } else if (newSafeUsd < 14 || cutRatio >= 0.15) {
    verdict = "tight";
  }

  return {
    verdict,
    oldSafePerDay,
    newSafePerDay,
    dailyDelta,
    remainingAfterPurchase,
  };
}
