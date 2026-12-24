import { describe, expect, it } from "vitest";
import {
  evaluatePurchase,
  getRunwayStatus,
  optimizeMonthlyAllowance,
  solveCategoryAllocations,
} from "../optimizer";
import { STUDENT_PERSONAS } from "../presets";

describe("optimizer engine", () => {
  it("computes consistent RunwayStatus across USD and IDR", () => {
    expect(
      getRunwayStatus({
        safeToSpendToday: 18,
        remainingDisposable: 250,
        projectedMonthEndBuffer: 120,
        paceDiffDays: 1,
        currency: "USD",
      })
    ).toBe("on_track");

    expect(
      getRunwayStatus({
        safeToSpendToday: 10,
        remainingDisposable: 140,
        projectedMonthEndBuffer: 40,
        paceDiffDays: -1,
        currency: "USD",
      })
    ).toBe("tight");

    // Equivalent IDR (~Rp 80.000/day = $5/day) triggers at_risk
    expect(
      getRunwayStatus({
        safeToSpendToday: 80000,
        remainingDisposable: 1120000,
        projectedMonthEndBuffer: 100000,
        paceDiffDays: 0,
        currency: "IDR",
      })
    ).toBe("at_risk");

    // Zero buffer forces at_risk even if safeToSpendToday looks okay
    expect(
      getRunwayStatus({
        safeToSpendToday: 16,
        remainingDisposable: 100,
        projectedMonthEndBuffer: 0,
        paceDiffDays: 0,
        currency: "USD",
      })
    ).toBe("at_risk");
  });

  it("satisfies category floors first and distributes surplus by priorityWeight", () => {
    const allocs = solveCategoryAllocations(300, [
      { id: "a", name: "Food", minFloor: 100, priorityWeight: 4, spentSoFar: 0 },
      { id: "b", name: "Social", minFloor: 50, priorityWeight: 1, spentSoFar: 0 },
    ]);
    // Surplus = 300 - 150 = 150 -> Food gets 100 + 120 = 220, Social gets 50 + 30 = 80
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

  it("optimizes US Undergrad and Jakarta Student profiles without NaN on last day of month", () => {
    const usResult = optimizeMonthlyAllowance(
      STUDENT_PERSONAS["us-undergrad"].monthlyProfile
    );
    expect(usResult.totalIncome).toBe(850);
    expect(usResult.totalFixedCosts).toBe(260);
    expect(usResult.remainingDays).toBe(14);
    expect(usResult.weeklyBurnPace.actual).toHaveLength(5);

    const lastDay = optimizeMonthlyAllowance({
      ...STUDENT_PERSONAS["jakarta-student"].monthlyProfile,
      currentDayOfMonth: 30,
      daysInMonth: 30,
    });
    expect(lastDay.remainingDays).toBe(1);
    expect(Number.isFinite(lastDay.safeToSpendToday)).toBe(true);
  });

  it("evaluates Can I Buy This? verdicts across fits, tight, hurt, and exceeds", () => {
    expect(
      evaluatePurchase({
        purchaseAmount: 15,
        remainingDisposable: 280,
        remainingDays: 14,
        currency: "USD",
      }).verdict
    ).toBe("fits");

    expect(
      evaluatePurchase({
        purchaseAmount: 60,
        remainingDisposable: 280,
        remainingDays: 14,
        currency: "USD",
      }).verdict
    ).toBe("tight");

    expect(
      evaluatePurchase({
        purchaseAmount: 150,
        remainingDisposable: 280,
        remainingDays: 14,
        currency: "USD",
      }).verdict
    ).toBe("hurt");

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
