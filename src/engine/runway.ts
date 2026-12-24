import type { RunwayResult, RunwayStatus, SemesterEvent } from "./types";

export interface SemesterRunwayInput {
  startingBalance: number;
  /** Recurring monthly allowance deposited at Weeks 1, 5, 9, 13 */
  monthlyAllowance: number;
  /** Extra monthly sinking fund set aside each month */
  monthlySinkingFund: number;
  /** Weekly part-time hours worked */
  partTimeHoursPerWeek: number;
  /** Hourly wage in active currency */
  partTimeHourlyWage: number;
  /** Recurring weekly living expenses (food, transit, rent share) */
  weeklyLivingBurn: number;
  /** Academic semester length in weeks (default 16) */
  totalWeeks?: number;
  /** Lumpy inflows/outflows (scholarships, aid drops, tuition installments, books) */
  events: SemesterEvent[];
}

/**
 * Deterministic 16-week academic cash-flow runway engine.
 *
 * Simulates weekly cash balance across a semester, detects every Cash-Crunch Week
 * (balance < 0), and computes the exact monthly sinking-fund addition needed to keep
 * the entire semester solvent.
 */
export function simulateSemesterRunway(input: SemesterRunwayInput): RunwayResult {
  const totalWeeks = Math.max(4, Math.min(24, Math.round(input.totalWeeks ?? 16)));
  const monthlyCycles = Math.max(1, Math.ceil(totalWeeks / 4));

  let balance = input.startingBalance;
  const weeklyBalances: number[] = [];
  const crunchWeeks: number[] = [];
  let minBalance = balance;

  for (let week = 1; week <= totalWeeks; week++) {
    // Monthly allowance & sinking fund arrive at the start of every 4-week cycle
    if (week % 4 === 1) {
      balance += Math.max(0, input.monthlyAllowance) + Math.max(0, input.monthlySinkingFund);
    }

    // Weekly part-time earnings minus recurring living costs
    balance +=
      Math.max(0, input.partTimeHoursPerWeek) * Math.max(0, input.partTimeHourlyWage);
    balance -= Math.max(0, input.weeklyLivingBurn);

    // Apply active lumpy academic events scheduled for this week
    for (const ev of input.events) {
      if (ev.active && ev.week === week) {
        balance += ev.amount;
      }
    }

    weeklyBalances.push(balance);
    if (balance < 0) {
      crunchWeeks.push(week);
    }
    if (balance < minBalance) {
      minBalance = balance;
    }
  }

  // Exact minimum monthly reserve needed to guarantee balance >= 0 on EVERY week:
  // Each monthly deposit arrives at weeks 1, 5, 9, 13..., so week `w` has received
  // `depositsUpToWeek = Math.floor((w - 1) / 4) + 1` deposits. Taking the max across
  // all deficit weeks guarantees every crunch week is eliminated.
  let recommendedMonthlySinkingFund = 0;
  for (let i = 0; i < weeklyBalances.length; i++) {
    const bal = weeklyBalances[i]!;
    if (bal < 0) {
      const depositsUpToWeek = Math.min(monthlyCycles, Math.floor(i / 4) + 1);
      const neededForWeek = Math.ceil(Math.abs(bal) / depositsUpToWeek);
      if (neededForWeek > recommendedMonthlySinkingFund) {
        recommendedMonthlySinkingFund = neededForWeek;
      }
    }
  }

  let status: RunwayStatus = "on_track";
  if (crunchWeeks.length >= 3) {
    status = "at_risk";
  } else if (crunchWeeks.length > 0) {
    status = "tight";
  }

  return {
    weeklyBalances,
    crunchWeeks,
    minBalance,
    recommendedMonthlySinkingFund,
    status,
  };
}
