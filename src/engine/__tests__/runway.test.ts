import { describe, expect, it } from "vitest";
import { simulateSemesterRunway } from "../runway";
import { STUDENT_PERSONAS } from "../presets";

describe("semester runway engine", () => {
  it("projects 16 weekly balances and detects crunch weeks accurately", () => {
    const result = simulateSemesterRunway({
      startingBalance: 200,
      monthlyAllowance: 600,
      monthlySinkingFund: 0,
      partTimeHoursPerWeek: 4,
      partTimeHourlyWage: 12,
      weeklyLivingBurn: 220,
      events: STUDENT_PERSONAS["us-undergrad"].semesterEvents,
    });

    expect(result.weeklyBalances).toHaveLength(16);
    expect(result.crunchWeeks.length).toBeGreaterThan(0);
    expect(result.minBalance).toBeLessThan(0);
    expect(result.recommendedMonthlySinkingFund).toBeGreaterThan(0);
    expect(["tight", "at_risk"]).toContain(result.status);
  });

  it("eliminates all crunch weeks when the recommended monthly sinking fund is applied", () => {
    const baseInput = {
      startingBalance: 200,
      monthlyAllowance: 600,
      monthlySinkingFund: 0,
      partTimeHoursPerWeek: 4,
      partTimeHourlyWage: 12,
      weeklyLivingBurn: 220,
      events: STUDENT_PERSONAS["us-undergrad"].semesterEvents,
    };

    const initial = simulateSemesterRunway(baseInput);
    expect(initial.crunchWeeks.length).toBeGreaterThan(0);

    const fixed = simulateSemesterRunway({
      ...baseInput,
      monthlySinkingFund: initial.recommendedMonthlySinkingFund,
    });

    expect(fixed.crunchWeeks).toHaveLength(0);
    expect(fixed.minBalance).toBeGreaterThanOrEqual(0);
    expect(fixed.status).toBe("on_track");
  });

  it("ignores inactive semester events", () => {
    const events = STUDENT_PERSONAS["us-undergrad"].semesterEvents.map((e) => ({
      ...e,
      active: false,
    }));
    const result = simulateSemesterRunway({
      startingBalance: 500,
      monthlyAllowance: 900,
      monthlySinkingFund: 0,
      partTimeHoursPerWeek: 5,
      partTimeHourlyWage: 15,
      weeklyLivingBurn: 200,
      events,
    });

    expect(result.crunchWeeks).toHaveLength(0);
    expect(result.status).toBe("on_track");
  });
});
