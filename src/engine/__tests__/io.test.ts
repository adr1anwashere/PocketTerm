import { describe, expect, it } from "vitest";
import {
  exportBudgetToCsv,
  exportStateToJson,
  parseImportedJson,
  type ExportablePocketTermState,
} from "../io";
import { STUDENT_PERSONAS } from "../presets";

function makeSampleState(): ExportablePocketTermState {
  const persona = STUDENT_PERSONAS["jakarta-student"];
  return {
    personaId: persona.id,
    currency: persona.currency,
    monthlyProfile: persona.monthlyProfile,
    semesterEvents: persona.semesterEvents,
    aidPackage: persona.aidPackage,
    shocks: persona.shocks,
    monthlySinkingFund: 500000,
    partTimeHoursPerWeek: 6,
    monthlySavingsToTuition: 400000,
  };
}

describe("JSON & CSV import/export engine", () => {
  it("round-trips PocketTerm state cleanly through JSON export & import", () => {
    const sample = makeSampleState();
    const json = exportStateToJson(sample);
    const parsed = parseImportedJson(json);

    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.state.currency).toBe("IDR");
      expect(parsed.state.monthlyProfile.monthlyAllowance).toBe(
        sample.monthlyProfile.monthlyAllowance
      );
      expect(parsed.state.semesterEvents).toHaveLength(
        sample.semesterEvents.length
      );
    }
  });

  it("rejects empty, invalid, or malformed JSON imports gracefully", () => {
    expect(parseImportedJson("").ok).toBe(false);
    expect(parseImportedJson("{not valid json").ok).toBe(false);
    expect(parseImportedJson(JSON.stringify({ currency: "BTC" })).ok).toBe(false);
  });

  it("exports a valid CSV summary containing monthly and semester rows", () => {
    const sample = makeSampleState();
    const csv = exportBudgetToCsv(sample);
    const lines = csv.split("\n");

    expect(lines[0]).toBe("Section,Item,Currency,Amount,Notes");
    expect(csv).toContain("Monthly Allowance,IDR,3800000");
    expect(csv).toContain("Semester Event");
    expect(csv).toContain("Education Financing");
  });
});
