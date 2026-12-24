import { describe, expect, it } from "vitest";
import { optimizeMonthlyAllowance } from "../optimizer";
import { convertPersonaCurrency, PERSONA_LIST, STUDENT_PERSONAS } from "../presets";

describe("student personas & currency conversion", () => {
  it("provides valid, finite optimizer outputs for all 3 built-in personas", () => {
    expect(PERSONA_LIST).toHaveLength(3);
    for (const persona of PERSONA_LIST) {
      const res = optimizeMonthlyAllowance(persona.monthlyProfile);
      expect(Number.isFinite(res.safeToSpendToday)).toBe(true);
      expect(res.totalIncome).toBeGreaterThan(0);
      expect(res.allocations.length).toBeGreaterThan(0);
    }
  });

  it("converts personas cleanly into EUR and IDR with realistic scale", () => {
    const usInEur = convertPersonaCurrency(STUDENT_PERSONAS["us-undergrad"], "EUR");
    expect(usInEur.currency).toBe("EUR");
    expect(usInEur.monthlyProfile.monthlyAllowance).toBeLessThan(
      STUDENT_PERSONAS["us-undergrad"].monthlyProfile.monthlyAllowance
    );

    const usInIdr = convertPersonaCurrency(STUDENT_PERSONAS["us-undergrad"], "IDR");
    expect(usInIdr.currency).toBe("IDR");
    expect(usInIdr.monthlyProfile.monthlyAllowance).toBeGreaterThan(5000000);
    expect(usInIdr.monthlyProfile.monthlyAllowance % 1000).toBe(0);
  });
});
