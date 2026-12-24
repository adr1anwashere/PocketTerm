"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  convertPersonaCurrency,
  formatCurrency,
  optimizeMonthlyAllowance,
  SLIDER_BOUNDS,
  STUDENT_PERSONAS,
  type BudgetCategory,
  type StudentPersona,
} from "@/engine";
import { usePocketTerm } from "@/store/PocketTermContext";
import {
  RUNWAY_STATUS_VISUALS,
  StatusIcon,
  StatusPill,
} from "@/components/shared/StatusBadge";
import { WarmSlider } from "@/components/shared/WarmSlider";
import { DayStepper } from "@/components/optimizer/DayStepper";
import { BurnPaceChart } from "@/components/optimizer/BurnPaceChart";
import { BuySimulator } from "@/components/optimizer/BuySimulator";
import { MathExplainer } from "@/components/shared/MathExplainer";

// Cohesive tonal palette (zero warning-amber on non-warning allocation bars)
const ALLOCATION_COLORS = [
  "var(--good)",
  "color-mix(in srgb, var(--good) 58%, var(--border))",
  "var(--text-muted)",
  "color-mix(in srgb, var(--good) 78%, var(--text-muted))",
];

export function OptimizerWorkbench() {
  const searchParams = useSearchParams();
  const {
    state,
    selectPersona,
    updateMonthlyProfile,
    updateCategoryWeight,
  } = usePocketTerm();

  const [showPriorities, setShowPriorities] = React.useState(false);

  // Support 1-click Landing persona deep-links (/app?persona=jakarta-student)
  const appliedParamRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    const param = searchParams.get("persona") as StudentPersona["id"] | null;
    if (param && param in STUDENT_PERSONAS && appliedParamRef.current !== param) {
      appliedParamRef.current = param;
      selectPersona(param);
    }
  }, [searchParams, selectPersona]);

  const { monthlyProfile, currency } = state;

  const result = React.useMemo(
    () => optimizeMonthlyAllowance(monthlyProfile),
    [monthlyProfile]
  );

  const meta = RUNWAY_STATUS_VISUALS[result.status];

  // Currency-calibrated slider ranges so no persona clamps to min
  const bounds = SLIDER_BOUNDS[currency];
  const allowMin = bounds.allowanceMin;
  const allowMax = bounds.allowanceMax;
  const allowStep = bounds.allowanceStep;

  const spentMin = 0;
  const spentMax = bounds.spentMax;
  const spentStep = bounds.spentStep;

  const spikeMin = 0;
  const spikeMax = bounds.spikeMax;
  const spikeStep = bounds.spikeStep;

  const totalSpike = monthlyProfile.upcomingSpikes.reduce(
    (sum, s) => sum + s.amount,
    0
  );

  // Profile baseline in active currency for "+X vs. default" delta readouts
  const baseline = React.useMemo(
    () =>
      convertPersonaCurrency(STUDENT_PERSONAS[state.personaId], currency)
        .monthlyProfile,
    [state.personaId, currency]
  );
  const baselineIncome =
    baseline.monthlyAllowance + baseline.partTimeMonthlyIncome;
  const baselineSpent = baseline.spentSoFar;
  const baselineSpike = baseline.upcomingSpikes.reduce(
    (sum, s) => sum + s.amount,
    0
  );

  // Dynamic "Spent so far" label synced with currentDayOfMonth
  const spentLabel =
    monthlyProfile.currentDayOfMonth <= 7
      ? "Spent so far (Week 1)"
      : monthlyProfile.currentDayOfMonth <= 14
        ? "Spent so far (Weeks 1–2)"
        : monthlyProfile.currentDayOfMonth <= 21
          ? "Spent so far (Weeks 1–3)"
          : "Spent so far this month";

  return (
    <div className="space-y-6">
      {/* Asymmetric Hero KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
        {/* Hero Card: You can spend today */}
        <div
          className="w-hero-card sm:col-span-2 lg:col-span-5 lg:row-span-2 p-6 flex flex-col justify-between gap-4"
          style={{
            background: meta.tint,
            borderColor:
              result.status === "on_track"
                ? "var(--border)"
                : meta.borderAccent,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-[13px] font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              You can spend today
            </span>
            <span
              className="rounded-full px-3 py-0.5 text-[13px] font-medium border"
              style={{
                background: "var(--surface)",
                color: "var(--text-muted)",
                borderColor: "var(--border)",
              }}
            >
              {result.remainingDays}{" "}
              {result.remainingDays === 1 ? "day" : "days"} left
            </span>
          </div>

          <div className="font-display text-4xl sm:text-5xl font-semibold">
            {formatCurrency(Math.max(0, result.safeToSpendToday), currency)}
          </div>

          <div
            className="flex items-start gap-2 text-[14px] font-medium w-status-transition"
            style={{ color: meta.textColor }}
          >
            <StatusIcon
              status={result.status}
              className="h-4 w-4 mt-0.5 shrink-0"
            />
            <span>{meta.heroCopy}</span>
          </div>
        </div>

        {/* Quieter KPI 1: Weekly allowance */}
        <div className="w-card lg:col-span-4 p-5">
          <div
            className="text-[13px] font-medium"
            style={{ color: "var(--text-muted)" }}
          >
            Your weekly allowance
          </div>
          <div className="font-display text-2xl font-semibold mt-1.5">
            {formatCurrency(Math.max(0, result.safeToSpendThisWeek), currency)}
          </div>
          <div
            className="text-[13px] mt-1"
            style={{ color: "var(--text-muted)" }}
          >
            Auto-rebalanced for this week
          </div>
        </div>

        {/* Quieter KPI 2: Month-end leftover (status-tinted!) */}
        <div className="w-card lg:col-span-3 p-5">
          <div
            className="text-[13px] font-medium"
            style={{ color: "var(--text-muted)" }}
          >
            Leftover at month&apos;s end
          </div>
          <div
            className="font-display text-2xl font-semibold mt-1.5 w-status-transition"
            style={{ color: meta.textColor }}
          >
            {formatCurrency(result.projectedMonthEndBuffer, currency)}
          </div>
          <div
            className="text-[13px] mt-1"
            style={{ color: "var(--text-muted)" }}
          >
            After fixed bills &amp; spikes
          </div>
        </div>

        {/* Quieter KPI 3: Unified Runway Health Card */}
        <div className="w-card sm:col-span-2 lg:col-span-7 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div
              className="text-[13px] font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              How your month looks
            </div>
            <div
              className="text-[13px] mt-1"
              style={{ color: "var(--text-muted)" }}
            >
              {meta.healthCopy}
            </div>
          </div>
          <StatusPill status={result.status} />
        </div>
      </section>

      {/* 2-Column Interactive Workbench */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="w-card p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold">
                Your monthly numbers
              </h2>
              <span
                className="text-[13px] font-medium tabular-nums"
                style={{ color: "var(--text-muted)" }}
              >
                Day {monthlyProfile.currentDayOfMonth} /{" "}
                {monthlyProfile.daysInMonth}
              </span>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <div
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: "var(--text-muted)" }}
                >
                  Money in
                </div>
                <WarmSlider
                  id="opt-allowance"
                  label="Monthly Allowance + Part-Time"
                  value={result.totalIncome}
                  min={allowMin}
                  max={allowMax}
                  step={allowStep}
                  currency={currency}
                  tone="income"
                  baselineValue={baselineIncome}
                  minLabel={formatCurrency(allowMin, currency, {
                    forceWhole: true,
                  })}
                  maxLabel={formatCurrency(allowMax, currency, {
                    forceWhole: true,
                  })}
                  onChange={(nextTotal) =>
                    updateMonthlyProfile((prev) => ({
                      ...prev,
                      monthlyAllowance: Math.max(
                        0,
                        nextTotal - prev.partTimeMonthlyIncome
                      ),
                    }))
                  }
                />
              </div>

              <div className="space-y-1">
                <div
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: "var(--text-muted)" }}
                >
                  Spent
                </div>
                <WarmSlider
                  id="opt-spent"
                  label={spentLabel}
                  value={monthlyProfile.spentSoFar}
                  min={spentMin}
                  max={spentMax}
                  step={spentStep}
                  currency={currency}
                  tone="spending"
                  baselineValue={baselineSpent}
                  minLabel={formatCurrency(spentMin, currency, {
                    forceWhole: true,
                  })}
                  maxLabel={formatCurrency(spentMax, currency, {
                    forceWhole: true,
                  })}
                  onChange={(spentSoFar) =>
                    updateMonthlyProfile((prev) => ({ ...prev, spentSoFar }))
                  }
                />
              </div>

              <div className="space-y-1">
                <div
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: "var(--text-muted)" }}
                >
                  Coming up
                </div>
                <WarmSlider
                  id="opt-spike"
                  label="Upcoming Spike (Textbooks / Fees)"
                  value={totalSpike}
                  min={spikeMin}
                  max={spikeMax}
                  step={spikeStep}
                  currency={currency}
                  tone="upcoming"
                  baselineValue={baselineSpike}
                  minLabel={formatCurrency(spikeMin, currency, {
                    forceWhole: true,
                  })}
                  maxLabel={formatCurrency(spikeMax, currency, {
                    forceWhole: true,
                  })}
                  onChange={(nextSpike) =>
                    updateMonthlyProfile((prev) => ({
                      ...prev,
                      upcomingSpikes: [
                        {
                          id: "spike-main",
                          name: "Upcoming Academic Spike",
                          amount: nextSpike,
                          week: 3,
                        },
                      ],
                    }))
                  }
                />
              </div>
            </div>

            {/* Simulate section: compact editable Day Stepper */}
            <div
              className="pt-4 border-t space-y-2"
              style={{ borderColor: "var(--border)" }}
            >
              <div
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Simulate
              </div>
              <DayStepper
                day={monthlyProfile.currentDayOfMonth}
                daysInMonth={monthlyProfile.daysInMonth}
                onChange={(nextDay) =>
                  updateMonthlyProfile((prev) => ({
                    ...prev,
                    currentDayOfMonth: nextDay,
                  }))
                }
              />
            </div>

            {/* Collapsible Priority Weight Controls */}
            <div
              className="pt-3 border-t"
              style={{ borderColor: "var(--border)" }}
            >
              <button
                type="button"
                onClick={() => setShowPriorities((v) => !v)}
                className="w-full flex items-center justify-between text-[13px] font-semibold py-1 focus-visible:outline-2 focus-visible:outline-[var(--good)] rounded-lg"
                style={{ color: "var(--text)" }}
              >
                <span>Tune category priorities (1–5)</span>
                {showPriorities ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              {showPriorities && (
                <div className="mt-3 space-y-3">
                  {monthlyProfile.categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between gap-3 text-[13px]"
                    >
                      <span style={{ color: "var(--text-muted)" }}>
                        {cat.name}
                      </span>
                      <div className="inline-flex items-center gap-1">
                        {([1, 2, 3, 4, 5] as const).map((w) => {
                          const active = cat.priorityWeight === w;
                          return (
                            <button
                              key={w}
                              type="button"
                              onClick={() =>
                                updateCategoryWeight(
                                  cat.id,
                                  w as BudgetCategory["priorityWeight"]
                                )
                              }
                              className="w-7 h-7 rounded-full text-[12px] font-semibold tabular-nums border transition-colors"
                              style={
                                active
                                  ? {
                                      background: "var(--good)",
                                      color: "var(--surface)",
                                      borderColor: "var(--good)",
                                    }
                                  : {
                                      background: "var(--surface-subtle)",
                                      color: "var(--text-muted)",
                                      borderColor: "var(--border)",
                                    }
                              }
                            >
                              {w}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <BuySimulator
            currency={currency}
            remainingDisposable={result.remainingDisposable}
            remainingDays={result.remainingDays}
          />
        </div>

        {/* Right Visualizations (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <BurnPaceChart result={result} />

          {/* Priority-Weighted Allocation Breakdown */}
          <div className="w-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold">
                Where your remaining cash goes
              </h2>
              <span
                className="text-[13px]"
                style={{ color: "var(--text-muted)" }}
              >
                Balanced to your priorities
              </span>
            </div>

            <div className="space-y-3.5">
              {result.allocations.map((item, idx) => (
                <div key={item.id}>
                  <div className="flex justify-between mb-1.5 text-[13px]">
                    <span>{item.name}</span>
                    <span className="tabular-nums font-semibold">
                      {formatCurrency(item.allocated, currency, {
                        forceWhole: true,
                      })}{" "}
                      <span style={{ color: "var(--text-muted)" }}>
                        ({item.percentage}%)
                      </span>
                    </span>
                  </div>
                  <div
                    className="w-full h-2.5 rounded-full overflow-hidden"
                    style={{ background: "var(--border)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${Math.min(100, Math.max(0, item.percentage))}%`,
                        background:
                          ALLOCATION_COLORS[idx % ALLOCATION_COLORS.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <MathExplainer
        title="How is this calculated? (Deterministic Optimizer Engine)"
        items={[
          {
            label: "Dynamic Daily Safe-to-Spend",
            explanation:
              "Subtracts fixed obligations, upcoming academic spikes, and logged Weeks 1–2 spending from monthly income, then divides by remaining days in the month so overspending early automatically rebalances Weeks 3–4.",
          },
          {
            label: "Floor-First Priority Solver",
            explanation:
              "Protects every category's minimum essentials floor first (scaling floors proportionally if cash is tight), then allocates remaining surplus proportionally to your 1–5 priority weights.",
          },
          {
            label: "Relative-Pace Status & Verdicts",
            explanation:
              "Status thresholds (On track, Tightening, Cash may run out) compare your daily safe-to-spend against your own ideal daily budget, and purchase verdicts scale by percentage impact (<5% fits, 5–15% careful, >15% hurts)—consistent across USD, SGD, EUR, and IDR.",
          },
        ]}
      />
    </div>
  );
}
