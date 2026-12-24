import type { CurrencyCode } from "./types";

export interface CurrencyMeta {
  code: CurrencyCode;
  locale: string;
  symbol: string;
  /** Approximate exchange rate relative to 1 USD for realistic preset scaling */
  ratePerUsd: number;
  /** Standard decimal places for small daily amounts */
  decimals: number;
  /** Decimal places for large totals */
  wholeDecimals: number;
}

export const CURRENCY_CONFIG: Record<CurrencyCode, CurrencyMeta> = {
  USD: {
    code: "USD",
    locale: "en-US",
    symbol: "$",
    ratePerUsd: 1,
    decimals: 2,
    wholeDecimals: 0,
  },
  SGD: {
    code: "SGD",
    locale: "en-SG",
    symbol: "S$",
    ratePerUsd: 1.35,
    decimals: 2,
    wholeDecimals: 0,
  },
  EUR: {
    code: "EUR",
    locale: "de-DE",
    symbol: "€",
    ratePerUsd: 0.92,
    decimals: 2,
    wholeDecimals: 0,
  },
  IDR: {
    code: "IDR",
    locale: "id-ID",
    symbol: "Rp",
    ratePerUsd: 16000,
    decimals: 0,
    wholeDecimals: 0,
  },
};

export interface BuySimulatorDefaults {
  defaultAmount: number;
  quickChips: readonly [number, number, number];
  exampleText: string;
}

export const BUY_DEFAULTS: Record<CurrencyCode, BuySimulatorDefaults> = {
  USD: {
    defaultAmount: 45,
    quickChips: [10, 45, 120],
    exampleText: "e.g., $45 dinner or $120 concert ticket",
  },
  SGD: {
    defaultAmount: 60,
    quickChips: [15, 60, 150],
    exampleText: "e.g., S$60 dinner or S$150 concert ticket",
  },
  EUR: {
    defaultAmount: 40,
    quickChips: [10, 40, 100],
    exampleText: "e.g., €40 dinner or €100 concert ticket",
  },
  IDR: {
    defaultAmount: 45000,
    quickChips: [25000, 50000, 150000],
    exampleText: "e.g., Rp 45.000 dinner or Rp 150.000 concert",
  },
};

export interface SliderBounds {
  allowanceMin: number;
  allowanceMax: number;
  allowanceStep: number;
  spentMax: number;
  spentStep: number;
  spikeMax: number;
  spikeStep: number;
  sinkingMax: number;
  sinkingStep: number;
  tuitionSaveMax: number;
  tuitionSaveStep: number;
}

/**
 * Currency-aware slider bounds & round step sizes (~50.000 IDR, ~10 USD/SGD/EUR).
 * Every slider starts at 0 so defaults sit comfortably inside the range with room
 * to drag both down and up.
 */
export const SLIDER_BOUNDS: Record<CurrencyCode, SliderBounds> = {
  USD: {
    allowanceMin: 0,
    allowanceMax: 1800,
    allowanceStep: 10,
    spentMax: 900,
    spentStep: 10,
    spikeMax: 400,
    spikeStep: 10,
    sinkingMax: 400,
    sinkingStep: 10,
    tuitionSaveMax: 300,
    tuitionSaveStep: 10,
  },
  SGD: {
    allowanceMin: 0,
    allowanceMax: 3400,
    allowanceStep: 10,
    spentMax: 1400,
    spentStep: 10,
    spikeMax: 600,
    spikeStep: 10,
    sinkingMax: 600,
    sinkingStep: 10,
    tuitionSaveMax: 400,
    tuitionSaveStep: 10,
  },
  EUR: {
    allowanceMin: 0,
    allowanceMax: 1800,
    allowanceStep: 10,
    spentMax: 900,
    spentStep: 10,
    spikeMax: 400,
    spikeStep: 10,
    sinkingMax: 400,
    sinkingStep: 10,
    tuitionSaveMax: 300,
    tuitionSaveStep: 10,
  },
  IDR: {
    allowanceMin: 0,
    allowanceMax: 9000000,
    allowanceStep: 50000,
    spentMax: 4500000,
    spentStep: 50000,
    spikeMax: 2000000,
    spikeStep: 50000,
    sinkingMax: 4000000,
    sinkingStep: 50000,
    tuitionSaveMax: 3000000,
    tuitionSaveStep: 50000,
  },
};

/**
 * Format a numeric value for hybrid slider display:
 * - IDR: no decimals, "." thousands separator (e.g., "Rp 4.500.000")
 * - USD/SGD/EUR: 2 decimals ONLY when the value has cents, otherwise whole (e.g., "$850" or "$850.50")
 */
export function formatSliderCurrency(
  amount: number,
  currency: CurrencyCode
): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const meta = CURRENCY_CONFIG[currency];
  const hasCents = currency !== "IDR" && Math.abs(safe - Math.round(safe)) > 0.001;
  return new Intl.NumberFormat(meta.locale, {
    style: "currency",
    currency,
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(safe);
}

/**
 * Format an amount already denominated in `currency`.
 * IDR always renders with 0 decimal places; large totals (>= 1,000) omit cents by default.
 */
export function formatCurrency(
  amount: number,
  currency: CurrencyCode,
  options?: { forceWhole?: boolean }
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const meta = CURRENCY_CONFIG[currency];
  const useWhole =
    currency === "IDR" ||
    options?.forceWhole === true ||
    Math.abs(safeAmount) >= 1000;
  const maxDigits = useWhole ? meta.wholeDecimals : meta.decimals;

  return new Intl.NumberFormat(meta.locale, {
    style: "currency",
    currency,
    maximumFractionDigits: maxDigits,
    minimumFractionDigits: useWhole ? 0 : meta.decimals,
  }).format(safeAmount);
}

/**
 * Format compact currency labels for chart Y-axes and tight badges (e.g., "$1.2K", "Rp 4,1jt").
 */
export function formatCompactCurrency(
  amount: number,
  currency: CurrencyCode
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const meta = CURRENCY_CONFIG[currency];
  const formatted = new Intl.NumberFormat(meta.locale, {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(safeAmount);

  if (currency === "IDR") {
    return formatted.replace(/\s+/g, " ").replace(" jt", "jt");
  }
  return formatted;
}

/**
 * Format a numeric value without the currency symbol for text inputs (e.g., "45.000" for IDR).
 */
export function formatLocalNumber(
  amount: number,
  currency: CurrencyCode
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const meta = CURRENCY_CONFIG[currency];
  return new Intl.NumberFormat(meta.locale, {
    maximumFractionDigits: currency === "IDR" ? 0 : 2,
  }).format(safeAmount);
}

export interface ParsedAmount {
  state: "ok" | "empty" | "negative";
  value: number;
}

/**
 * Robustly parse user-typed currency strings across locales:
 * - IDR accepts "45000", "45.000", "45,000" -> 45000
 * - EUR accepts "40", "40,50", "40.50", "1.200,50"
 * - USD/SGD accepts "45", "45.50", "1,200.50"
 */
export function parseLocalAmount(
  raw: string,
  currency: CurrencyCode
): ParsedAmount {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { state: "empty", value: 0 };
  }
  if (trimmed.includes("-")) {
    return { state: "negative", value: -1 };
  }

  const cleaned = trimmed.replace(/[^\d.,]/g, "");
  if (!cleaned) {
    return { state: "empty", value: 0 };
  }

  let parsed: number;
  if (currency === "IDR") {
    parsed = Number(cleaned.replace(/[.,]/g, ""));
  } else if (currency === "EUR") {
    if (cleaned.includes(",") && cleaned.includes(".")) {
      parsed = Number(cleaned.replace(/\./g, "").replace(",", "."));
    } else if (cleaned.includes(",")) {
      parsed = Number(cleaned.replace(",", "."));
    } else {
      parsed = Number(cleaned);
    }
  } else {
    parsed = Number(cleaned.replace(/,/g, ""));
  }

  if (!Number.isFinite(parsed)) {
    return { state: "empty", value: 0 };
  }

  return { state: "ok", value: parsed };
}

/**
 * Convert a USD-base value to the target currency (rounding IDR to nearest 1,000).
 */
export function convertFromUsd(usdAmount: number, currency: CurrencyCode): number {
  const raw = usdAmount * CURRENCY_CONFIG[currency].ratePerUsd;
  if (currency === "IDR") {
    return Math.round(raw / 1000) * 1000;
  }
  return Math.round(raw * 100) / 100;
}

/**
 * Convert a local-currency amount back to USD-equivalent base units for currency-invariant thresholds.
 */
export function convertToUsd(localAmount: number, currency: CurrencyCode): number {
  return localAmount / CURRENCY_CONFIG[currency].ratePerUsd;
}
