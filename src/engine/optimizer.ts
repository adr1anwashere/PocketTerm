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
 *
 * Thresholds are evaluated RELATIVE to the student's own ideal daily budget
 * (`dailyPaceRatio = safeToSpendToday / idealDailyBudget`), so local purchasing
 * power (e.g., Jakarta IDR vs. US USD) never triggers false warnings:
 * - at_risk:  remainingDisposable <= 0  OR  projectedMonthEndBuffer <= 0
 *             OR  dailyPaceRatio < 0.45  OR  paceDiffDays <= -4
 * - tight:    dailyPaceRatio < 0.85  OR  paceDiffDays <= -2
 * - on_track: remaining > 0 AND buffer > 0 AND dailyPaceRatio >= 0.85 AND paceDiffDays > -2
 */
export function getRunwayStatus(params: {
  safeToSpendToday: number;
  idealDailyBudget: number;
  remainingDisposable: number;
  projectedMonthEndBuffer: number;
  paceDiffDays: number;
}): RunwayStatus {
  const {
    safeToSpendToday,
    idealDailyBudget,
    remainingDisposable,
    projectedMonthEndBuffer,
    paceDiffDays,
  } = params;

  const dailyPaceRatio =
    idealDailyBudget > 0 ? safeToSpendToday / idealDailyBudget : 0;

  if (
    remainingDisposable <= 0 ||
    projectedMonthEndBuffer <= 0 ||
    dailyPaceRatio < 0.45 ||
    paceDiffDays <= -4
  ) {
    return "at_risk";
  }
  if (dailyPaceRatio < 0.85 || paceDiffDays <= -2) {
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

  const totalFloors = categories.reduce(
    (sum, c) => sum + Math.max(0, c.minFloor),
    0
  );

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
  const totalWeight = categories.reduce(
    (sum, c) => sum + Math.max(1, c.priorityWeight),
    0
  );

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
 * - Day-aware Week 1–4 burn pace curve vs. ideal linear runway
 * - Priority-weighted remaining category allocations
 * - Unified relative-pace RunwayStatus
 */
export function optimizeMonthlyAllowance(
  profile: MonthlyProfile
): OptimizerResult {
  const daysInMonth = Math.max(28, Math.min(31, Math.round(profile.daysInMonth)));
  const currentDay = Math.max(
    1,
    Math.min(daysInMonth, Math.round(profile.currentDayOfMonth))
  );
  // Always keep at least 1 remaining day so division by zero is impossible on the last day
  const remainingDays = Math.max(1, daysInMonth - currentDay);

  const totalIncome =
    Math.max(0, profile.monthlyAllowance) +
    Math.max(0, profile.partTimeMonthlyIncome);
  const totalFixedCosts = profile.fixedCosts.reduce(
    (sum, item) => sum + Math.max(0, item.amount),
    0
  );
  const totalUpcomingSpikes = profile.upcomingSpikes.reduce(
    (sum, item) => sum + Math.max(0, item.amount),
    0
  );
  const spentSoFar = Math.max(0, profile.spentSoFar);

  const startingDiscretionaryPool = Math.max(0, totalIncome - totalFixedCosts);
  const remainingDisposable =
    startingDiscretionaryPool - totalUpcomingSpikes - spentSoFar;
  const safeToSpendToday = remainingDisposable / remainingDays;
  const safeToSpendThisWeek = safeToSpendToday * Math.min(7, remainingDays);

  // Target emergency/buffer reserve equals ~15% of starting discretionary pool
  const targetReserve = startingDiscretionaryPool * 0.15;
  const projectedMonthEndBuffer =
    remainingDisposable < 0
      ? remainingDisposable
      : Math.max(0, remainingDisposable - targetReserve);

  // Ideal daily budget over the full month (excluding fixed obligations)
  const idealDailyBudget = startingDiscretionaryPool / daysInMonth;

  // Pace difference in days relative to where the student SHOULD be on `currentDay`
  const expectedSpendByToday = idealDailyBudget * (currentDay - 1);
  const paceDiffDays =
    idealDailyBudget <= 0
      ? -daysInMonth
      : Math.round(
          (expectedSpendByToday - spentSoFar - totalUpcomingSpikes * 0.5) /
            Math.max(0.01, idealDailyBudget)
        );

  // Day-aware Week 1–4 Burn Pace trajectory (Start, Wk 1, Wk 2, Wk 3, Wk 4)
  // Smoothly interpolates logged spending up to `currentDay`, then projects remaining weeks
  const ideal = [
    startingDiscretionaryPool,
    startingDiscretionaryPool * 0.75,
    startingDiscretionaryPool * 0.5,
    startingDiscretionaryPool * 0.25,
    0,
  ];

  const elapsedDays = Math.max(1, currentDay - 1);
  const loggedDailyRate = spentSoFar / elapsedDays;
  const projectedDailyRate = Math.max(0, safeToSpendToday);

  const balanceAtDay = (day: number): number => {
    if (day === 0) return startingDiscretionaryPool;
    if (day <= currentDay) {
      return startingDiscretionaryPool - loggedDailyRate * (day - 1);
    }
    const atCurrent = startingDiscretionaryPool - spentSoFar;
    const daysAfter = day - currentDay;
    const spikeHit = day >= Math.round(daysInMonth * 0.7) ? totalUpcomingSpikes : 0;
    return atCurrent - spikeHit - projectedDailyRate * daysAfter * 0.85;
  };

  const actual = [
    startingDiscretionaryPool,
    balanceAtDay(Math.round(daysInMonth * 0.25)),
    balanceAtDay(Math.round(daysInMonth * 0.5)),
    balanceAtDay(Math.round(daysInMonth * 0.75)),
    remainingDisposable < 0 ? remainingDisposable : projectedMonthEndBuffer,
  ];

  const status = getRunwayStatus({
    safeToSpendToday,
    idealDailyBudget,
    remainingDisposable,
    projectedMonthEndBuffer,
    paceDiffDays,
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
  cutPercent: number;
  remainingAfterPurchase: number;
}

/**
 * Evaluate a hypothetical purchase ("Can I buy this?") against the student's remaining cash.
 *
 * Thresholds are percentage-based so verdicts are consistent across every currency
 * and never raise false alarms on tiny purchases (e.g., 1.5% daily drop):
 * - exceeds: purchaseAmount > remainingDisposable
 * - hurt:    cuts daily room by > 15%  OR  leaves <= 0 daily room
 * - tight:   cuts daily room by 5%–15%
 * - fits:    cuts daily room by < 5%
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
  const cutRatio = oldSafePerDay > 0 ? dailyDelta / oldSafePerDay : 1;
  const cutPercent = Math.round(cutRatio * 1000) / 10;

  if (purchase > params.remainingDisposable) {
    return {
      verdict: "exceeds",
      oldSafePerDay,
      newSafePerDay,
      dailyDelta,
      cutPercent,
      remainingAfterPurchase,
    };
  }

  let verdict: BuyVerdict = "fits";
  if (newSafePerDay <= 0 || cutRatio > 0.15) {
    verdict = "hurt";
  } else if (cutRatio >= 0.05) {
    verdict = "tight";
  }

  return {
    verdict,
    oldSafePerDay,
    newSafePerDay,
    dailyDelta,
    cutPercent,
    remainingAfterPurchase,
  };
}
