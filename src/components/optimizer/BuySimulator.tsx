"use client";

import * as React from "react";
import {
  BUY_DEFAULTS,
  CURRENCY_CONFIG,
  evaluatePurchase,
  formatCurrency,
  formatLocalNumber,
  parseLocalAmount,
  type CurrencyCode,
  type RunwayStatus,
} from "@/engine";
import {
  RUNWAY_STATUS_VISUALS,
  StatusIcon,
} from "@/components/shared/StatusBadge";

interface BuySimulatorProps {
  currency: CurrencyCode;
  remainingDisposable: number;
  remainingDays: number;
}

export function BuySimulator({
  currency,
  remainingDisposable,
  remainingDays,
}: BuySimulatorProps) {
  const buyCfg = BUY_DEFAULTS[currency];
  const curCfg = CURRENCY_CONFIG[currency];

  const [rawInput, setRawInput] = React.useState(() =>
    formatLocalNumber(buyCfg.defaultAmount, currency)
  );
  const [parsed, setParsed] = React.useState(() => ({
    state: "ok" as "ok" | "empty" | "negative",
    value: buyCfg.defaultAmount,
  }));

  // Reset input to sensible currency default whenever currency toggles
  React.useEffect(() => {
    const nextDefault = BUY_DEFAULTS[currency].defaultAmount;
    setRawInput(formatLocalNumber(nextDefault, currency));
    setParsed({ state: "ok", value: nextDefault });
  }, [currency]);

  const handleChange = (nextRaw: string) => {
    setRawInput(nextRaw);
    setParsed(parseLocalAmount(nextRaw, currency));
  };

  const handleBlur = () => {
    if (parsed.state === "ok" && parsed.value > 0) {
      setRawInput(formatLocalNumber(parsed.value, currency));
    }
  };

  const handleChipClick = (amount: number) => {
    setRawInput(formatLocalNumber(amount, currency));
    setParsed({ state: "ok", value: amount });
  };

  const evaluation =
    parsed.state === "ok" && parsed.value > 0
      ? evaluatePurchase({
          purchaseAmount: parsed.value,
          remainingDisposable,
          remainingDays,
          currency,
        })
      : null;

  let verdictStatus: RunwayStatus | null = null;
  let headline = "";
  let detail = "";

  if (parsed.state === "negative") {
    verdictStatus = "tight";
    headline = "Enter a positive amount";
    detail = "Type a purchase price above 0 or tap a quick pick above.";
  } else if (parsed.state === "empty" || parsed.value === 0) {
    headline = "Ready to test a purchase";
    detail =
      "Enter an amount or tap a quick pick above to see how it affects your daily room.";
  } else if (evaluation) {
    const oldStr = formatCurrency(
      Math.max(0, evaluation.oldSafePerDay),
      currency
    );
    const newStr = formatCurrency(
      Math.max(0, evaluation.newSafePerDay),
      currency
    );

    if (evaluation.verdict === "exceeds") {
      verdictStatus = "at_risk";
      headline = "That's more than your remaining cash this month";
      detail = `Daily room: ${oldStr} → ${formatCurrency(0, currency)} (${formatCurrency(evaluation.remainingAfterPurchase, currency)} short)`;
    } else if (evaluation.verdict === "hurt") {
      verdictStatus = "at_risk";
      headline = "That'll hurt";
      detail = `Daily room: ${oldStr} → ${newStr}`;
    } else if (evaluation.verdict === "tight") {
      verdictStatus = "tight";
      headline = "Careful, this tightens your week";
      detail = `Daily room: ${oldStr} → ${newStr}`;
    } else {
      verdictStatus = "on_track";
      headline = "Yes, go for it";
      detail = `Daily room: ${oldStr} → ${newStr}`;
    }
  }

  const meta = verdictStatus ? RUNWAY_STATUS_VISUALS[verdictStatus] : null;

  return (
    <div className="w-card p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-semibold">
          Can I buy this?
        </h2>
        <span className="text-[13px]" style={{ color: "var(--text-muted)" }}>
          Check before you tap
        </span>
      </div>

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center">
            <span
              className="absolute left-3.5 text-[13px] font-semibold pointer-events-none select-none"
              style={{ color: "var(--text-muted)" }}
            >
              {curCfg.symbol}
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={rawInput}
              placeholder={formatLocalNumber(buyCfg.defaultAmount, currency)}
              aria-label="Purchase amount"
              onChange={(e) => handleChange(e.target.value)}
              onBlur={handleBlur}
              className={`w-input w-44 pr-4 py-2 text-[15px] font-semibold ${
                curCfg.symbol.length > 1 ? "pl-11" : "pl-9"
              }`}
            />
          </div>
          <span className="text-[13px]" style={{ color: "var(--text-muted)" }}>
            {buyCfg.exampleText}
          </span>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          aria-label="Quick purchase amounts"
        >
          {buyCfg.quickChips.map((chipAmount) => {
            const active =
              parsed.state === "ok" && parsed.value === chipAmount;
            return (
              <button
                key={chipAmount}
                type="button"
                onClick={() => handleChipClick(chipAmount)}
                className="w-chip px-3 py-1 text-[13px] font-medium tabular-nums"
                style={
                  active
                    ? {
                        background: "var(--good-tint)",
                        color: "var(--good)",
                        borderColor: "var(--good)",
                      }
                    : undefined
                }
              >
                {curCfg.symbol}
                {curCfg.symbol === "Rp" ? " " : ""}
                {formatLocalNumber(chipAmount, currency)}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="p-4 text-[14px] leading-relaxed flex items-start gap-2.5 border w-status-transition"
        style={{
          borderRadius: "16px",
          background: meta ? meta.tint : "var(--surface-subtle)",
          color: meta ? meta.textColor : "var(--text-muted)",
          borderColor:
            meta && verdictStatus !== "on_track"
              ? meta.borderAccent
              : "var(--border)",
        }}
      >
        {verdictStatus && (
          <StatusIcon
            status={verdictStatus}
            className="h-4 w-4 mt-0.5 shrink-0"
          />
        )}
        <div>
          <div
            className="font-semibold text-[15px]"
            style={!meta ? { color: "var(--text)" } : undefined}
          >
            {headline}
          </div>
          <div className="text-[14px] mt-0.5 tabular-nums">{detail}</div>
        </div>
      </div>
    </div>
  );
}
