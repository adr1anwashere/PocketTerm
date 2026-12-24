import { describe, expect, it } from "vitest";
import {
  evaluatePurchase,
  getRunwayStatus,
  optimizeMonthlyAllowance,
  solveCategoryAllocations,
} from "../optimizer";
import { STUDENT_PERSONAS } from "../presets";
import { SLIDER_BOUNDS } from "../currency";

describe("optimizer engine", () => {
  it("computes relative-pace RunwayStatus consistently across USD and IDR", () => {
    expect(
      getRunwayStatus({
        safeToSpendToday: 18,
        idealDailyBudget: 19,
        remainingDisposable: 250,
        projectedMonthEndBuffer: 120,
        paceDiffDays: 1,
      })
    ).toBe("on_track");

    // Jakarta student with Rp 100.000/day vs ideal Rp 90.000/day MUST be on_track (not penalized by US thresholds!)
    expect(
      getRunwayStatus({
        safeToSpendToday: 100000,
        idealDailyBudget: 90000,
        remainingDisposable: 2900000,
        projectedMonthEndBuffer: 2349000,
        paceDiffDays: 2,
      })
    ).toBe("on_track");

    expect(
      getRunwayStatus({
        safeToSpendToday: 12,
        idealDailyBudget: 19,
        remainingDisposable: 168,
        projectedMonthEndBuffer: 40,
        paceDiffDays: -1,
      })
    ).toBe("tight");

    // Zero buffer forces at_risk
    expect(
      getRunwayStatus({
        safeToSpendToday: 16,
        idealDailyBudget: 18,
        remainingDisposable: 100,
        projectedMonthEndBuffer: 0,
        paceDiffDays: 0,
      })
    ).toBe("at_risk");
  });

  it("satisfies category floors first and distributes surplus by priorityWeight", () => {
    const allocs = solveCategoryAllocations(300, [
      { id: "a", name: "Food", minFloor: 100, priorityWeight: 4, spentSoFar: 0 },
      { id: "b", name: "Social", minFloor: 50, priorityWeight: 1, spentSoFar: 0 },
    ]);
    expect(allocs[0]!.allocated).toBeCloseTo(220, 5);
    expect(allocs[1]!.allocated).toBeCloseTo(80, 5);
  });

  it("scales floors proportionally when pool is smaller than total floors and handles deficit cleanly", () => {
    const tight = solveCategoryAllocations(75, [
      { id: "a", name: "Food", minFloor: 100, priorityWeight: 5, spentSoFar: 0 },
      { id: "b", name: "Social", minFloor: 50, priorityWeight: 1, spentSoFar: 0 },
    ]);
    expect(tight[0]!.allocated).toBeCloseTo(50, 5);
    expect(tight[1]!.allocated).toBeCloseTo(25, 5);

    const deficit = solveCategoryAllocations(-120, [
      { id: "a", name: "Food", minFloor: 100, priorityWeight: 5, spentSoFar: 0 },
    ]);
    expect(deficit[0]!.allocated).toBe(0);
    expect(Number.isNaN(deficit[0]!.percentage)).toBe(false);
  });

  it("keeps all built-in personas mid-month within slider bounds and contradiction-free", () => {
    for (const persona of Object.values(STUDENT_PERSONAS)) {
      const mp = persona.monthlyProfile;
      const res = optimizeMonthlyAllowance(mp);
      const bounds = SLIDER_BOUNDS[persona.currency];

      expect(mp.currentDayOfMonth).toBeGreaterThan(1);
      expect(mp.spentSoFar).toBeGreaterThan(0);
      expect(res.totalIncome).toBeGreaterThan(bounds.allowanceMin);
      expect(res.totalIncome).toBeLessThan(bounds.allowanceMax);
      expect(res.weeklyBurnPace.actual).toHaveLength(5);
    }

    // Raka with Rp 0 spent on Day 1 must be on_track, never tight
    const rakaZeroSpent = optimizeMonthlyAllowance({
      ...STUDENT_PERSONAS["jakarta-student"].monthlyProfile,
      currentDayOfMonth: 1,
      spentSoFar: 0,
      upcomingSpikes: [],
    });
    expect(rakaZeroSpent.status).toBe("on_track");
  });

  it("evaluates percentage-based Can I Buy This? verdicts accurately across currencies", () => {
    // 1.5% drop in IDR (Rp 45.000 out of Rp 2.900.000 remaining) MUST fit comfortably
    expect(
      evaluatePurchase({
        purchaseAmount: 45000,
        remainingDisposable: 2900000,
        remainingDays: 29,
        currency: "IDR",
      }).verdict
    ).toBe("fits");

    // 10% drop -> tight
    expect(
      evaluatePurchase({
        purchaseAmount: 28,
        remainingDisposable: 280,
        remainingDays: 14,
        currency: "USD",
      }).verdict
    ).toBe("tight");

    // 25% drop -> hurt
    expect(
      evaluatePurchase({
        purchaseAmount: 70,
        remainingDisposable: 280,
        remainingDays: 14,
        currency: "USD",
      }).verdict
    ).toBe("hurt");

    // Exceeds remaining -> exceeds
    expect(
      evaluatePurchase({
        purchaseAmount: 350,
        remainingDisposable: 280,
        remainingDays: 14,
        currency: "USD",
      }).verdict
    ).toBe("exceeds");
  });
});
