"use client";

import * as React from "react";

interface DayStepperProps {
  day: number;
  daysInMonth: number;
  onChange: (nextDay: number) => void;
}

/**
 * Compact, keyboard- and touch-friendly (44px target) Day-of-Month stepper
 * with a directly editable day input (1..daysInMonth).
 */
export function DayStepper({ day, daysInMonth, onChange }: DayStepperProps) {
  const [draft, setDraft] = React.useState(String(day));
  const [errorMsg, setErrorMsg] = React.useState("");

  React.useEffect(() => {
    setDraft(String(day));
  }, [day]);

  const commit = (raw: string) => {
    const trimmed = raw.trim();
    const num = Number(trimmed);
    if (!trimmed || !Number.isInteger(num) || num < 1 || num > daysInMonth) {
      setErrorMsg(`Enter a day between 1 and ${daysInMonth}.`);
      setDraft(String(day));
      return;
    }
    setErrorMsg("");
    onChange(num);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px]" style={{ color: "var(--text)" }}>
          Current day of month
        </span>

        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous day"
            disabled={day <= 1}
            onClick={() => {
              setErrorMsg("");
              onChange(Math.max(1, day - 1));
            }}
            className="inline-flex items-center justify-center h-11 w-11 rounded-full border text-[16px] font-semibold transition-colors hover:border-[var(--good)] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--good)] focus-visible:outline-offset-2"
            style={{
              background: "var(--surface-subtle)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          >
            −
          </button>

          <div
            className="inline-flex items-center gap-1 px-2.5 h-11 rounded-full border text-[13px]"
            style={{
              background: "var(--bg)",
              borderColor: "var(--border)",
            }}
          >
            <span style={{ color: "var(--text-muted)" }}>Day</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Current day of month"
              value={draft}
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => {
                setDraft(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              onBlur={() => commit(draft)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commit(draft);
                  e.currentTarget.blur();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  setErrorMsg("");
                  setDraft(String(day));
                  e.currentTarget.blur();
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  onChange(Math.min(daysInMonth, day + 1));
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  onChange(Math.max(1, day - 1));
                }
              }}
              className="w-8 text-center font-semibold tabular-nums bg-transparent focus:outline-none"
              style={{ color: "var(--text)" }}
            />
          </div>

          <button
            type="button"
            aria-label="Next day"
            disabled={day >= daysInMonth}
            onClick={() => {
              setErrorMsg("");
              onChange(Math.min(daysInMonth, day + 1));
            }}
            className="inline-flex items-center justify-center h-11 w-11 rounded-full border text-[16px] font-semibold transition-colors hover:border-[var(--good)] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--good)] focus-visible:outline-offset-2"
            style={{
              background: "var(--surface-subtle)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          >
            +
          </button>
        </div>
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`text-[13px] font-medium ${errorMsg ? "" : "sr-only"}`}
        style={{ color: "var(--risk-text)" }}
      >
        {errorMsg}
      </div>
    </div>
  );
}
