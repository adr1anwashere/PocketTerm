"use client";

import * as React from "react";
import {
  formatSliderCurrency,
  parseLocalAmount,
  type CurrencyCode,
} from "@/engine";

export type SliderTone = "income" | "spending" | "upcoming" | "neutral";

const TONE_ACCENT: Record<SliderTone, string> = {
  income: "var(--good)",
  spending: "var(--text-muted)",
  upcoming: "var(--caution)",
  neutral: "var(--text-muted)",
};

interface WarmSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  /** Optional hard upper cap for manually typed values (defaults to 10x max) */
  hardMax?: number;
  /** Currency mode for formatting/parsing, or omit for plain numeric units (e.g., hours) */
  currency?: CurrencyCode;
  /** Optional suffix for display (e.g., "/mo" or " hrs") */
  unitSuffix?: string;
  /** Custom formatted display string when editable={false} */
  valueLabel?: string;
  minLabel: string;
  maxLabel: string;
  /** Semantic color for slider fill & thumb ring */
  tone?: SliderTone;
  /** Optional baseline default for showing "+Rp 200.000 vs. default" delta */
  baselineValue?: number;
  /** Set false on Landing live preview where manual typing is disabled */
  editable?: boolean;
  onChange: (value: number) => void;
}

function formatDisplay(
  val: number,
  currency?: CurrencyCode,
  unitSuffix?: string
): string {
  const base = currency
    ? formatSliderCurrency(val, currency)
    : `${Math.round(val * 100) / 100}`;
  return unitSuffix ? `${base}${unitSuffix}` : base;
}

export function WarmSlider({
  id,
  label,
  value,
  min,
  max,
  step,
  hardMax,
  currency,
  unitSuffix = "",
  valueLabel,
  minLabel,
  maxLabel,
  tone = "income",
  baselineValue,
  editable = true,
  onChange,
}: WarmSliderProps) {
  const effectiveHardMax = hardMax ?? Math.max(max * 10, 100);
  const accent = TONE_ACCENT[tone];

  const formattedCommitted =
    valueLabel ?? formatDisplay(value, currency, unitSuffix);

  const [draft, setDraft] = React.useState(formattedCommitted);
  const [isFocused, setIsFocused] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState("");

  // Sync text draft whenever external value or currency changes (while not actively typing)
  React.useEffect(() => {
    if (!isFocused) {
      setDraft(formatDisplay(value, currency, unitSuffix));
      setErrorMsg("");
    }
  }, [value, currency, unitSuffix, isFocused]);

  // Pin slider thumb visually within [min, max] while preserving out-of-range typed value
  const clampedForThumb = Math.min(max, Math.max(min, value));
  const pct = max > min ? ((clampedForThumb - min) / (max - min)) * 100 : 0;
  const isAboveRange = value > max;
  const isBelowRange = value < min;

  // Compute delta from baseline (hidden when equal)
  const delta =
    baselineValue !== undefined ? value - baselineValue : 0;
  const showDelta =
    baselineValue !== undefined && Math.abs(delta) > 0.005;
  const deltaText = showDelta
    ? `${delta > 0 ? "+" : "−"}${formatDisplay(
        Math.abs(delta),
        currency,
        unitSuffix
      )} vs. default`
    : "";

  const commitDraft = (raw: string): boolean => {
    const trimmed = raw.trim();
    if (!trimmed) {
      setErrorMsg("Enter a number.");
      return false;
    }

    let numericValue: number;
    if (currency) {
      const parsed = parseLocalAmount(trimmed, currency);
      if (parsed.state === "negative") {
        setErrorMsg("Amount must be 0 or higher.");
        return false;
      }
      if (parsed.state === "empty") {
        setErrorMsg("Enter a valid number.");
        return false;
      }
      numericValue = parsed.value;
    } else {
      if (trimmed.includes("-")) {
        setErrorMsg("Value must be 0 or higher.");
        return false;
      }
      const cleaned = trimmed.replace(/[^\d.]/g, "");
      numericValue = Number(cleaned);
      if (!cleaned || !Number.isFinite(numericValue)) {
        setErrorMsg("Enter a valid number.");
        return false;
      }
    }

    if (numericValue > effectiveHardMax) {
      setErrorMsg(
        `Max allowed is ${formatDisplay(effectiveHardMax, currency, unitSuffix)}.`
      );
      return false;
    }

    setErrorMsg("");
    onChange(numericValue);
    setDraft(formatDisplay(numericValue, currency, unitSuffix));
    return true;
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (!commitDraft(draft)) {
        // Keep focus so user can see error and correct, or blur on next Tab
        return;
      }
      e.currentTarget.blur();
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      setErrorMsg("");
      setDraft(formatDisplay(value, currency, unitSuffix));
      e.currentTarget.blur();
      return;
    }

    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const multiplier = e.shiftKey ? 10 : 1;
      const dir = e.key === "ArrowUp" ? 1 : -1;
      const next = Math.min(
        effectiveHardMax,
        Math.max(0, value + dir * step * multiplier)
      );
      setErrorMsg("");
      onChange(next);
      setDraft(formatDisplay(next, currency, unitSuffix));
    }
  };

  const handleInputBlur = () => {
    setIsFocused(false);
    if (!commitDraft(draft)) {
      // Revert to last valid value on blur
      setDraft(formatDisplay(value, currency, unitSuffix));
    }
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(e.target.value);
    setErrorMsg("");
    onChange(next);
    setDraft(formatDisplay(next, currency, unitSuffix));
  };

  const inputId = `${id}-input`;

  return (
    <div className="space-y-0.5">
      {/* Label + Right-aligned Typeable Value */}
      <div className="flex items-center justify-between gap-2 text-[13px]">
        <label
          htmlFor={id}
          className="inline-flex items-center gap-1.5 min-w-0"
          style={{ color: "var(--text)" }}
        >
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: accent }}
            aria-hidden="true"
          />
          <span className="truncate">{label}</span>
        </label>

        {editable ? (
          <div className="inline-flex items-center gap-1 shrink-0">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="opacity-55 shrink-0 pointer-events-none"
              style={{ color: "var(--text-muted)" }}
              aria-hidden="true"
            >
              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
            </svg>
            <input
              id={inputId}
              type="text"
              inputMode={
                currency && currency !== "IDR" ? "decimal" : "numeric"
              }
              aria-label={`${label} value`}
              value={draft}
              onFocus={(e) => {
                setIsFocused(true);
                e.currentTarget.select();
              }}
              onChange={(e) => {
                setDraft(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              onKeyDown={handleInputKeyDown}
              onBlur={handleInputBlur}
              className="w-inline-value-input w-28 sm:w-32 px-1.5 py-0.5 text-right font-semibold text-[14px]"
            />
          </div>
        ) : (
          <span className="tabular-nums font-semibold text-[14px] shrink-0">
            {formattedCommitted}
          </span>
        )}
      </div>

      {/* Subtle Delta from Baseline (only when different from profile default) */}
      {showDelta && (
        <div
          className="text-right text-[12px] tabular-nums"
          style={{ color: "var(--text-muted)" }}
        >
          {deltaText}
        </div>
      )}

      {/* Range Slider with 44px touch target & semantic track fill */}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={clampedForThumb}
        aria-valuetext={formattedCommitted}
        aria-controls={editable ? inputId : undefined}
        onChange={handleSliderChange}
        className="w-slider w-full"
        style={
          {
            "--slider-accent": accent,
            "--slider-track-bg": `linear-gradient(to right, ${accent} 0%, ${accent} ${pct}%, var(--border) ${pct}%, var(--border) 100%)`,
          } as React.CSSProperties
        }
      />

      {/* Compact Min/Max Track-End Labels (12px, >= 4.5:1 contrast) */}
      <div
        className="flex items-center justify-between -mt-2 text-[12px] tabular-nums"
        style={{ color: "var(--text-muted)" }}
      >
        <span>{minLabel}</span>
        {(isAboveRange || isBelowRange) && (
          <span
            className="font-medium"
            style={{ color: "var(--text-muted)" }}
          >
            {isAboveRange ? "Above slider range" : "Below slider range"}
          </span>
        )}
        <span>{maxLabel}</span>
      </div>

      {/* Always-mounted polite validation region (zero layout shift when empty) */}
      <div
        role="status"
        aria-live="polite"
        className={`text-[13px] font-medium ${errorMsg ? "mt-1" : "sr-only"}`}
        style={{ color: "var(--risk-text)" }}
      >
        {errorMsg}
      </div>
    </div>
  );
}
