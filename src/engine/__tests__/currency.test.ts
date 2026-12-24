import { describe, expect, it } from "vitest";
import {
  convertFromUsd,
  convertToUsd,
  formatCompactCurrency,
  formatCurrency,
  formatLocalNumber,
  formatSliderCurrency,
  parseLocalAmount,
} from "../currency";

describe("currency engine", () => {
  it("formats USD, SGD, EUR, and IDR with correct decimals", () => {
    expect(formatCurrency(18.4, "USD")).toBe("$18.40");
    expect(formatCurrency(1250, "USD")).toBe("$1,250");
    expect(formatCurrency(45000, "IDR")).toMatch(/Rp\s*45\.000/);
    expect(formatCurrency(45000.89, "IDR")).not.toContain(",89");
    expect(formatCurrency(60, "SGD")).toContain("60.00");
    expect(formatCurrency(40.5, "EUR")).toContain("40,50");
  });

  it("formats compact currency labels cleanly for chart axes", () => {
    expect(formatCompactCurrency(1200, "USD")).toBe("$1.2K");
    const idrCompact = formatCompactCurrency(4100000, "IDR");
    expect(idrCompact).toMatch(/Rp/);
    expect(idrCompact).toContain("4,1");
  });

  it("parses IDR amounts with dots, commas, or raw digits identically", () => {
    expect(parseLocalAmount("45000", "IDR")).toEqual({ state: "ok", value: 45000 });
    expect(parseLocalAmount("45.000", "IDR")).toEqual({ state: "ok", value: 45000 });
    expect(parseLocalAmount("45,000", "IDR")).toEqual({ state: "ok", value: 45000 });
    expect(parseLocalAmount("Rp 150.000", "IDR")).toEqual({
      state: "ok",
      value: 150000,
    });
  });

  it("parses EUR and USD decimals and guards edge cases", () => {
    expect(parseLocalAmount("40,50", "EUR")).toEqual({ state: "ok", value: 40.5 });
    expect(parseLocalAmount("1.200,50", "EUR")).toEqual({
      state: "ok",
      value: 1200.5,
    });
    expect(parseLocalAmount("1,250.75", "USD")).toEqual({
      state: "ok",
      value: 1250.75,
    });
    expect(parseLocalAmount("", "USD")).toEqual({ state: "empty", value: 0 });
    expect(parseLocalAmount("   ", "IDR")).toEqual({ state: "empty", value: 0 });
    expect(parseLocalAmount("-25", "USD")).toEqual({
      state: "negative",
      value: -1,
    });
  });

  it("formats local input numbers and converts USD <-> IDR cleanly", () => {
    expect(formatLocalNumber(45000, "IDR")).toBe("45.000");
    expect(convertFromUsd(10, "IDR")).toBe(160000);
    expect(convertToUsd(160000, "IDR")).toBe(10);
  });

  it("formats slider currency with decimals only when cents exist (0 decimals for IDR)", () => {
    expect(formatSliderCurrency(850, "USD")).toBe("$850");
    expect(formatSliderCurrency(1200.5, "USD")).toBe("$1,200.50");
    expect(formatSliderCurrency(4800000, "IDR")).toMatch(/Rp\s*4\.800\.000/);
    expect(parseLocalAmount("$1,200.50", "USD")).toEqual({
      state: "ok",
      value: 1200.5,
    });
    expect(parseLocalAmount("Rp 4.800.000", "IDR")).toEqual({
      state: "ok",
      value: 4800000,
    });
  });
});
