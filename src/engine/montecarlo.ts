import type { MonteCarloConfig, MonteCarloResult } from "./types";

/**
 * Deterministic 32-bit Linear Congruential Generator (Numerical Recipes parameters).
 * Ensures identical seed + inputs always produce reproducible simulation percentiles.
 */
function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    // Open interval (0, 1) so Math.log(u) in Box-Muller never receives 0
    return (state + 0.5) / 4294967296;
  };
}

/**
 * Standard normal sample N(0, 1) via Box-Muller transform.
 */
function sampleStandardNormal(rand: () => number): number {
  const u1 = rand();
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor(sorted.length * p)));
  return sorted[idx]!;
}

/**
 * Seeded Monte Carlo semester survival simulator (default 1,000 runs, < 50ms client-side).
 *
 * Models monthly Gaussian spending variance plus one-time student shock events
 * (e.g., laptop repair, medical bill, sudden fee hike). Each active shock fires at
 * most once per simulated semester with per-month probability calibrated to its
 * semester probability: p_month = 1 - (1 - p_semester)^(1 / stepCount).
 */
export function runMonteCarloSimulation(
  config: MonteCarloConfig
): MonteCarloResult {
  const runs = Math.max(10, Math.min(10000, Math.round(config.runs)));
  const months = Math.max(2, Math.min(12, Math.round(config.months)));
  const stepCount = months - 1;
  const rand = createSeededRng(config.seed);

  const trajectories: number[][] = Array.from({ length: months }, () =>
    new Array<number>(runs)
  );

  // Precompute per-month shock trigger probability from semester probability
  const activeShocks = config.shocks
    .filter((s) => s.active && s.semesterProbability > 0 && s.cost > 0)
    .map((s) => {
      const clampedProb = Math.min(0.99, Math.max(0, s.semesterProbability));
      const monthlyProb = 1 - Math.pow(1 - clampedProb, 1 / stepCount);
      return { id: s.id, cost: s.cost, monthlyProb };
    });

  let survivedCount = 0;

  for (let r = 0; r < runs; r++) {
    let balance = config.startingBalance;
    trajectories[0]![r] = balance;
    let stayedSolvent = balance >= 0;
    const fired = new Set<string>();

    for (let m = 1; m < months; m++) {
      const noise = sampleStandardNormal(rand) * Math.max(0, config.monthlyStdDev);
      balance += config.monthlyNetDrift + noise;

      for (const shock of activeShocks) {
        if (!fired.has(shock.id) && rand() < shock.monthlyProb) {
          balance -= shock.cost;
          fired.add(shock.id);
        }
      }

      if (balance < 0) {
        stayedSolvent = false;
      }
      trajectories[m]![r] = balance;
    }

    if (stayedSolvent) {
      survivedCount++;
    }
  }

  const p10: number[] = [];
  const p25: number[] = [];
  const p50: number[] = [];
  const p75: number[] = [];
  const p90: number[] = [];

  for (let m = 0; m < months; m++) {
    const sorted = trajectories[m]!.slice().sort((a, b) => a - b);
    p10.push(percentile(sorted, 0.1));
    p25.push(percentile(sorted, 0.25));
    p50.push(percentile(sorted, 0.5));
    p75.push(percentile(sorted, 0.75));
    p90.push(percentile(sorted, 0.9));
  }

  return {
    runs,
    survivalProbability: Math.round((survivedCount / runs) * 100),
    p10,
    p25,
    p50,
    p75,
    p90,
  };
}

/**
 * Computes 4-year principal + accrued unsubsidized loan interest avoided
 * when a student redirects `monthlySavings` toward tuition/loan reduction.
 *
 * When `maxDebtCap` (e.g., total 4-year loans) is provided, debt avoided is
 * strictly capped at actual loans so the tool never claims more debt avoided
 * than exists, and any overflow is reported transparently as `extraCashCushion`.
 */
export function calculateFourYearDebtAvoided(
  monthlySavings: number,
  annualApr: number,
  maxDebtCap?: number,
  unsubsidizedFourYearCap?: number
): {
  principalAvoided: number;
  interestAvoided: number;
  totalAvoided: number;
  extraCashCushion: number;
} {
  const monthly = Math.max(0, monthlySavings);
  const months = 48;
  const rawPrincipal = monthly * months;

  const totalDebtCap =
    maxDebtCap !== undefined ? Math.max(0, maxDebtCap) : rawPrincipal;
  const principalAvoided = Math.min(rawPrincipal, totalDebtCap);
  const extraCashCushion = Math.max(0, rawPrincipal - principalAvoided);

  if (principalAvoided === 0 || annualApr <= 0) {
    return {
      principalAvoided,
      interestAvoided: 0,
      totalAvoided: principalAvoided,
      extraCashCushion,
    };
  }

  // Only the unsubsidized portion accrues interest during enrollment
  const unsubPrincipal =
    unsubsidizedFourYearCap !== undefined
      ? Math.min(principalAvoided, Math.max(0, unsubsidizedFourYearCap))
      : principalAvoided;

  if (unsubPrincipal === 0) {
    return {
      principalAvoided,
      interestAvoided: 0,
      totalAvoided: principalAvoided,
      extraCashCushion,
    };
  }

  const effectiveMonthlyForInterest = unsubPrincipal / months;
  const r = annualApr / 12;
  const futureValue =
    effectiveMonthlyForInterest * ((Math.pow(1 + r, months) - 1) / r);
  const interestAvoided = Math.max(0, futureValue - unsubPrincipal);

  return {
    principalAvoided,
    interestAvoided,
    totalAvoided: principalAvoided + interestAvoided,
    extraCashCushion,
  };
}
