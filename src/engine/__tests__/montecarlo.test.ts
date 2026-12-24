import { describe, expect, it } from "vitest";
import {
  calculateFourYearDebtAvoided,
  runMonteCarloSimulation,
} from "../montecarlo";
import { STUDENT_PERSONAS } from "../presets";

describe("Monte Carlo risk & debt engine", () => {
  it("is 100% deterministic for identical seed and produces ordered percentiles", () => {
    const config = {
      startingBalance: 700,
      monthlyNetDrift: 20,
      monthlyStdDev: 95,
      months: 5,
      runs: 1000,
      seed: 202612,
      shocks: STUDENT_PERSONAS["us-undergrad"].shocks,
    };

    const runA = runMonteCarloSimulation(config);
    const runB = runMonteCarloSimulation(config);

    expect(runA).toEqual(runB);
    expect(runA.p50).toHaveLength(5);

    for (let m = 0; m < 5; m++) {
      expect(runA.p10[m]!).toBeLessThanOrEqual(runA.p25[m]!);
      expect(runA.p25[m]!).toBeLessThanOrEqual(runA.p50[m]!);
      expect(runA.p50[m]!).toBeLessThanOrEqual(runA.p75[m]!);
      expect(runA.p75[m]!).toBeLessThanOrEqual(runA.p90[m]!);
    }
  });

  it("widens downside and lowers survival probability when shocks are active", () => {
    const noShocks = runMonteCarloSimulation({
      startingBalance: 650,
      monthlyNetDrift: 15,
      monthlyStdDev: 80,
      months: 5,
      runs: 1000,
      seed: 202612,
      shocks: STUDENT_PERSONAS["us-undergrad"].shocks.map((s) => ({
        ...s,
        active: false,
      })),
    });

    const allShocks = runMonteCarloSimulation({
      startingBalance: 650,
      monthlyNetDrift: 15,
      monthlyStdDev: 80,
      months: 5,
      runs: 1000,
      seed: 202612,
      shocks: STUDENT_PERSONAS["us-undergrad"].shocks.map((s) => ({
        ...s,
        active: true,
      })),
    });

    expect(allShocks.survivalProbability).toBeLessThanOrEqual(
      noShocks.survivalProbability
    );
    expect(allShocks.p10[4]!).toBeLessThan(noShocks.p10[4]!);
  });

  it("executes 1,000 runs well under the 50ms client-side performance budget", () => {
    const start = performance.now();
    runMonteCarloSimulation({
      startingBalance: 700,
      monthlyNetDrift: 20,
      monthlyStdDev: 95,
      months: 5,
      runs: 1000,
      seed: 202612,
      shocks: STUDENT_PERSONAS["us-undergrad"].shocks,
    });
    const elapsedMs = performance.now() - start;
    expect(elapsedMs).toBeLessThan(50);
  });

  it("calculates 4-year debt avoided accurately and caps at actual loans", () => {
    const zeroApr = calculateFourYearDebtAvoided(100, 0);
    expect(zeroApr.principalAvoided).toBe(4800);
    expect(zeroApr.interestAvoided).toBe(0);
    expect(zeroApr.totalAvoided).toBe(4800);
    expect(zeroApr.extraCashCushion).toBe(0);

    const withApr = calculateFourYearDebtAvoided(75, 0.065);
    expect(withApr.principalAvoided).toBe(3600);
    expect(withApr.interestAvoided).toBeGreaterThan(450);
    expect(withApr.totalAvoided).toBeGreaterThan(4050);

    // Regression: when savings (1.2M * 48 = 57.6M) exceed actual 4-yr loans (2.5M, 0 unsub),
    // debt avoided caps at 2.5M and reports the rest as extraCashCushion
    const capped = calculateFourYearDebtAvoided(1200000, 0.06, 2500000, 0);
    expect(capped.principalAvoided).toBe(2500000);
    expect(capped.interestAvoided).toBe(0);
    expect(capped.totalAvoided).toBe(2500000);
    expect(capped.extraCashCushion).toBe(1200000 * 48 - 2500000);
  });
});
