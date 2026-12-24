"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import {
  convertFromUsd,
  formatCurrency,
  parseLocalAmount,
  simulateSemesterRunway,
  SLIDER_BOUNDS,
} from "@/engine";
import { usePocketTerm } from "@/store/PocketTermContext";
import {
  RUNWAY_STATUS_VISUALS,
  StatusIcon,
} from "@/components/shared/StatusBadge";
import { WarmSlider } from "@/components/shared/WarmSlider";
import { SemesterRunwayChart } from "@/components/runway/SemesterRunwayChart";
import { MathExplainer } from "@/components/shared/MathExplainer";

export function RunwayWorkbench() {
  const {
    state,
    toggleSemesterEvent,
    addSemesterEvent,
    setMonthlySinkingFund,
    setPartTimeHoursPerWeek,
  } = usePocketTerm();

  const {
    currency,
    monthlyProfile,
    semesterEvents,
    monthlySinkingFund,
    partTimeHoursPerWeek,
  } = state;

  // Compact inline custom event form state
  const [showAddForm, setShowAddForm] = React.useState(false);
  const [newName, setNewName] = React.useState("");
  const [newWeek, setNewWeek] = React.useState(8);
  const [newAmountRaw, setNewAmountRaw] = React.useState("");
  const [newKind, setNewKind] = React.useState<"outflow" | "inflow">("outflow");

  // Realistic semester baseline parameters scaled to active currency
  const startingBalance = convertFromUsd(320, currency);
  const hourlyWage = convertFromUsd(14, currency);
  const weeklyLivingBurn = convertFromUsd(215, currency);

  const result = React.useMemo(
    () =>
      simulateSemesterRunway({
        startingBalance,
        monthlyAllowance: monthlyProfile.monthlyAllowance,
        monthlySinkingFund,
        partTimeHoursPerWeek,
        partTimeHourlyWage: hourlyWage,
        weeklyLivingBurn,
        totalWeeks: 16,
        events: semesterEvents,
      }),
    [
      startingBalance,
      monthlyProfile.monthlyAllowance,
      monthlySinkingFund,
      partTimeHoursPerWeek,
      hourlyWage,
      weeklyLivingBurn,
      semesterEvents,
    ]
  );

  const meta = RUNWAY_STATUS_VISUALS[result.status];

  const troughWeekNum =
    result.weeklyBalances.findIndex((b) => b === result.minBalance) + 1;
  const endingBalance =
    result.weeklyBalances[result.weeklyBalances.length - 1] ?? 0;

  const bounds = SLIDER_BOUNDS[currency];
  const fundMax = bounds.sinkingMax;
  const fundStep = bounds.sinkingStep;
  const baselineFund = convertFromUsd(60, currency);

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseLocalAmount(newAmountRaw, currency);
    if (!newName.trim() || parsed.state !== "ok" || parsed.value <= 0) return;

    addSemesterEvent({
      name: newName.trim(),
      week: Math.max(1, Math.min(16, newWeek)),
      amount: newKind === "inflow" ? parsed.value : -parsed.value,
      active: true,
    });
    setNewName("");
    setNewAmountRaw("");
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Crunch-Week Status Banner */}
      <section
        className="w-card p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 w-status-transition"
        style={{
          background: meta.tint,
          borderColor:
            result.status === "on_track" ? "var(--border)" : meta.borderAccent,
        }}
      >
        <div className="flex items-start gap-3">
          <span
            className="mt-0.5 shrink-0"
            style={{ color: meta.textColor }}
          >
            <StatusIcon status={result.status} className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-lg font-semibold">
              {result.crunchWeeks.length === 0
                ? "Smooth semester runway — zero crunch weeks!"
                : `${result.crunchWeeks.length} cash-crunch ${
                    result.crunchWeeks.length === 1 ? "week" : "weeks"
                  } spotted (${result.crunchWeeks
                    .map((w) => `W${w}`)
                    .join(", ")})`}
            </h1>
            <p className="text-[13px] mt-0.5" style={{ color: "var(--text-muted)" }}>
              {result.crunchWeeks.length === 0
                ? "Your allowance, aid drops, and reserve comfortably cover every tuition & book spike."
                : `Adding ${formatCurrency(
                    result.recommendedMonthlySinkingFund,
                    currency,
                    { forceWhole: true }
                  )}/mo to your sinking fund eliminates every shortfall.`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <div className="md:text-right">
            <div className="text-[13px]" style={{ color: "var(--text-muted)" }}>
              Extra monthly reserve needed
            </div>
            <div
              className="font-display text-2xl font-semibold tabular-nums"
              style={{ color: meta.textColor }}
            >
              {formatCurrency(
                result.recommendedMonthlySinkingFund,
                currency,
                { forceWhole: true }
              )}
              /mo
            </div>
          </div>

          {result.recommendedMonthlySinkingFund > 0 && (
            <button
              type="button"
              onClick={() =>
                setMonthlySinkingFund(
                  monthlySinkingFund + result.recommendedMonthlySinkingFund
                )
              }
              className="rounded-full px-4 py-2 text-[13px] font-semibold transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-[var(--good)]"
              style={{
                background: "var(--good)",
                color: "var(--surface)",
              }}
            >
              Apply reserve fix
            </button>
          )}
        </div>
      </section>

      {/* 3 Quick Semester Stats Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="w-card p-4">
          <div className="text-[13px] font-medium" style={{ color: "var(--text-muted)" }}>
            Lowest semester balance
          </div>
          <div
            className="font-display text-2xl font-semibold mt-1 tabular-nums"
            style={{
              color: result.minBalance < 0 ? "var(--risk-text)" : "var(--good)",
            }}
          >
            {formatCurrency(result.minBalance, currency, { forceWhole: true })}
          </div>
        </div>
        <div className="w-card p-4">
          <div className="text-[13px] font-medium" style={{ color: "var(--text-muted)" }}>
            Tightest week
          </div>
          <div className="font-display text-2xl font-semibold mt-1 tabular-nums">
            Week {Math.max(1, troughWeekNum)}
          </div>
        </div>
        <div className="w-card p-4">
          <div className="text-[13px] font-medium" style={{ color: "var(--text-muted)" }}>
            Projected ending balance (W16)
          </div>
          <div
            className="font-display text-2xl font-semibold mt-1 tabular-nums"
            style={{
              color: endingBalance < 0 ? "var(--risk-text)" : "var(--text)",
            }}
          >
            {formatCurrency(endingBalance, currency, { forceWhole: true })}
          </div>
        </div>
      </section>

      {/* 16-Week Full-Width Annotated Area Chart */}
      <SemesterRunwayChart
        result={result}
        currency={currency}
        events={semesterEvents}
      />

      {/* Controls & Lumpy Event Ledger */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="w-card lg:col-span-5 p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-semibold">
              Test semester adjustments
            </h2>
            <p className="text-[13px] mt-0.5" style={{ color: "var(--text-muted)" }}>
              See how extra monthly savings or campus shifts eliminate crunch
              weeks
            </p>
          </div>

          <div className="space-y-4">
            <WarmSlider
              id="rw-sinking"
              label="Monthly sinking fund set aside"
              value={monthlySinkingFund}
              min={0}
              max={fundMax}
              step={fundStep}
              currency={currency}
              unitSuffix="/mo"
              tone="income"
              baselineValue={baselineFund}
              minLabel={formatCurrency(0, currency, { forceWhole: true })}
              maxLabel={formatCurrency(fundMax, currency, { forceWhole: true })}
              onChange={setMonthlySinkingFund}
            />

            <WarmSlider
              id="rw-hours"
              label="Part-time campus hours / week"
              value={partTimeHoursPerWeek}
              min={0}
              max={20}
              step={1}
              hardMax={60}
              unitSuffix=" hrs"
              tone="neutral"
              baselineValue={6}
              minLabel="0 hrs"
              maxLabel="20 hrs"
              onChange={setPartTimeHoursPerWeek}
            />
          </div>

          <div
            className="pt-4 border-t grid grid-cols-2 gap-3 text-[13px]"
            style={{ borderColor: "var(--border)" }}
          >
            <div>
              <div style={{ color: "var(--text-muted)" }}>Starting cash</div>
              <div className="font-semibold tabular-nums mt-0.5">
                {formatCurrency(startingBalance, currency, { forceWhole: true })}
              </div>
            </div>
            <div>
              <div style={{ color: "var(--text-muted)" }}>Weekly living burn</div>
              <div className="font-semibold tabular-nums mt-0.5">
                {formatCurrency(weeklyLivingBurn, currency, { forceWhole: true })}/wk
              </div>
            </div>
          </div>
        </div>

        <div className="w-card lg:col-span-7 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold">
                Upcoming lumpy semester events
              </h2>
              <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
                Toggle events on/off or add your own tuition &amp; aid dates
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold border transition-colors hover:border-[var(--good)]"
              style={{
                background: "var(--surface-subtle)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add event
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddEvent}
              className="p-4 border space-y-3"
              style={{
                background: "var(--surface-subtle)",
                borderColor: "var(--border)",
                borderRadius: "16px",
              }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-[13px]">
                <input
                  type="text"
                  required
                  placeholder="Event name (e.g., Lab Fee)"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-input sm:col-span-5 px-3.5 py-2"
                />
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  placeholder="Amount"
                  value={newAmountRaw}
                  onChange={(e) => setNewAmountRaw(e.target.value)}
                  className="w-input sm:col-span-3 px-3.5 py-2"
                />
                <select
                  aria-label="Event week"
                  value={newWeek}
                  onChange={(e) => setNewWeek(Number(e.target.value))}
                  className="w-input sm:col-span-2 px-3 py-2"
                >
                  {Array.from({ length: 16 }, (_, i) => i + 1).map((w) => (
                    <option key={w} value={w}>
                      Wk {w}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Event type"
                  value={newKind}
                  onChange={(e) =>
                    setNewKind(e.target.value as "outflow" | "inflow")
                  }
                  className="w-input sm:col-span-2 px-3 py-2"
                >
                  <option value="outflow">Expense</option>
                  <option value="inflow">Inflow</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="rounded-full px-3.5 py-1.5 text-[13px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full px-4 py-1.5 text-[13px] font-semibold"
                  style={{
                    background: "var(--good)",
                    color: "var(--surface)",
                  }}
                >
                  Save event
                </button>
              </div>
            </form>
          )}

          <div
            className="divide-y text-[13px]"
            style={{ borderColor: "var(--border)" }}
          >
            {semesterEvents.map((ev) => (
              <label
                key={ev.id}
                className="py-3 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={ev.active}
                    onChange={() => toggleSemesterEvent(ev.id)}
                    className="w-4 h-4 accent-[var(--good)] cursor-pointer"
                  />
                  <div>
                    <div
                      className={`font-medium ${
                        ev.active ? "" : "line-through opacity-55"
                      }`}
                    >
                      {ev.name}
                    </div>
                    <div style={{ color: "var(--text-muted)" }}>
                      Week {ev.week}
                    </div>
                  </div>
                </div>
                <span
                  className="tabular-nums font-semibold"
                  style={{
                    color:
                      ev.amount >= 0 ? "var(--good)" : "var(--risk-text)",
                  }}
                >
                  {ev.amount >= 0 ? "+" : ""}
                  {formatCurrency(ev.amount, currency, { forceWhole: true })}
                </span>
              </label>
            ))}
          </div>
        </div>
      </section>

      <MathExplainer
        title="How is this calculated? (16-Week Lumpy Runway & Sinking-Fund Solver)"
        items={[
          {
            label: "Academic-Calendar Cash Flow",
            explanation:
              "Simulates 16 weekly steps where monthly allowance & sinking-fund deposits arrive every 4 weeks (W1, W5, W9, W13), weekly campus pay offsets living burn, and active tuition/aid events hit on their exact week.",
          },
          {
            label: "Crunch-Week Detection",
            explanation:
              "Flags every week where projected balance dips below zero before it happens—catching mid-semester tuition installment cliffs that standard monthly budgets miss.",
          },
          {
            label: "Exact Sinking-Fund Fix",
            explanation:
              "Takes the maximum of ceil(|deficit_w| / depositsUpTo(w)) across all negative weeks so applying the recommended monthly reserve is mathematically guaranteed to clear every crunch week.",
          },
        ]}
      />
    </div>
  );
}
