"use client";

import * as React from "react";
import { ChevronDown, ExternalLink, Loader2, Sparkles } from "lucide-react";
import {
  calculateFourYearDebtAvoided,
  convertFromUsd,
  convertToUsd,
  formatCurrency,
  runMonteCarloSimulation,
  SLIDER_BOUNDS,
  type AidPackage,
  type RunwayStatus,
} from "@/engine";
import {
  educationCostProvider,
  fetchGradBuddyColleges,
  fetchGradBuddyPlan,
  gradBuddyPlanToAidPackage,
  type GradBuddyCollege,
  type GradBuddyLivePlan,
} from "@/adapters/gradbuddy";
import { usePocketTerm } from "@/store/PocketTermContext";
import {
  RUNWAY_STATUS_VISUALS,
  StatusIcon,
} from "@/components/shared/StatusBadge";
import { WarmSlider } from "@/components/shared/WarmSlider";
import { MonteCarloFanChart } from "@/components/lab/MonteCarloFanChart";
import { MathExplainer } from "@/components/shared/MathExplainer";

const US_STATES = [
  "CA",
  "FL",
  "GA",
  "IL",
  "MA",
  "MI",
  "MN",
  "NC",
  "NY",
  "OH",
  "PA",
  "TX",
  "VA",
  "WA",
] as const;

const COMMON_MAJORS = [
  "Computer Science",
  "Economics",
  "Biology",
  "Mechanical Engineering",
  "Business Administration",
  "Psychology",
  "Nursing",
] as const;

export function LabWorkbench() {
  const {
    state,
    setAidPackage,
    setMonthlySavingsToTuition,
    toggleShock,
  } = usePocketTerm();

  const { currency, aidPackage, shocks, monthlySavingsToTuition } = state;
  const [samplePackages, setSamplePackages] = React.useState<AidPackage[]>([]);

  // Live GradBuddy Plan API state
  const [gbState, setGbState] = React.useState<string>("MN");
  const [gbColleges, setGbColleges] = React.useState<GradBuddyCollege[]>([]);
  const [gbCollegeId, setGbCollegeId] = React.useState<string>("174066");
  const [gbMajor, setGbMajor] = React.useState<string>("Economics");
  const [gbFamilyIncome, setGbFamilyIncome] = React.useState<number>(48000);
  const [gbLoading, setGbLoading] = React.useState<boolean>(false);
  const [gbCollegesLoading, setGbCollegesLoading] =
    React.useState<boolean>(false);
  const [gbError, setGbError] = React.useState<string>("");
  const [gbPlan, setGbPlan] = React.useState<GradBuddyLivePlan | null>(null);

  React.useEffect(() => {
    let active = true;
    educationCostProvider.getSamplePackages(currency).then((pkgs) => {
      if (active) setSamplePackages(pkgs);
    });
    return () => {
      active = false;
    };
  }, [currency]);

  React.useEffect(() => {
    let active = true;
    setGbCollegesLoading(true);
    fetchGradBuddyColleges(gbState)
      .then((list) => {
        if (!active) return;
        setGbColleges(list);
        if (list.length > 0 && !list.some((c) => c.unitId === gbCollegeId)) {
          const preferred =
            gbState === "MN"
              ? list.find((c) => c.unitId === "174066") ?? list[0]!
              : list[0]!;
          setGbCollegeId(preferred.unitId);
        }
      })
      .catch(() => {
        if (active) setGbColleges([]);
      })
      .finally(() => {
        if (active) setGbCollegesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [gbState]);

  const handleFetchGradBuddyPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setGbError("");
    setGbLoading(true);
    try {
      const studentAnnualUsd = Math.round(
        convertToUsd(monthlySavingsToTuition * 12, currency)
      );
      const livePlan = await fetchGradBuddyPlan({
        college: gbCollegeId,
        major: gbMajor,
        state: gbState,
        familyIncome: gbFamilyIncome,
        studentContribution: studentAnnualUsd,
      });
      setGbPlan(livePlan);
      setAidPackage(gradBuddyPlanToAidPackage(livePlan, currency));
    } catch (err) {
      setGbError(
        err instanceof Error ? err.message : "Could not fetch GradBuddy plan."
      );
    } finally {
      setGbLoading(false);
    }
  };

  const bounds = SLIDER_BOUNDS[currency];
  const saveMax = bounds.tuitionSaveMax;
  const saveStep = bounds.tuitionSaveStep;
  const baselineSave = convertFromUsd(75, currency);
  const annualSavings = monthlySavingsToTuition * 12;

  const totalFourYearLoans =
    (aidPackage.subsidizedLoans + aidPackage.unsubsidizedLoans) * 4;
  const unsubFourYearLoans = aidPackage.unsubsidizedLoans * 4;

  const debtAvoided = React.useMemo(
    () =>
      calculateFourYearDebtAvoided(
        monthlySavingsToTuition,
        aidPackage.unsubsidizedApr,
        totalFourYearLoans,
        unsubFourYearLoans
      ),
    [
      monthlySavingsToTuition,
      aidPackage.unsubsidizedApr,
      totalFourYearLoans,
      unsubFourYearLoans,
    ]
  );

  // Stacked tuition/aid breakdown adjusted by monthly savings redirected from allowance
  const parts = React.useMemo(() => {
    const adjustedUnsub = Math.max(
      0,
      aidPackage.unsubsidizedLoans - annualSavings
    );
    const cashCovered = aidPackage.outOfPocketGap + annualSavings;
    return [
      {
        name: "Grants & Scholarships",
        val: aidPackage.grantsAndScholarships,
        color: "var(--good)",
        note: "Free aid",
      },
      {
        name: "Subsidized Loans",
        val: aidPackage.subsidizedLoans,
        color: "var(--caution)",
        note: "0% while enrolled",
      },
      {
        name: "Unsubsidized Loans",
        val: adjustedUnsub,
        color: "var(--risk)",
        note: `${(aidPackage.unsubsidizedApr * 100).toFixed(1)}% APR accruing`,
      },
      {
        name: "Out-of-Pocket + Savings",
        val: cashCovered,
        color: "var(--text-muted)",
        note: "Covered by cash",
      },
    ];
  }, [aidPackage, annualSavings]);

  const totalCost = Math.max(
    1,
    parts.reduce((sum, p) => sum + p.val, 0)
  );

  // 1,000-run seeded deterministic Monte Carlo simulation
  const mcResult = React.useMemo(
    () =>
      runMonteCarloSimulation({
        startingBalance:
          convertFromUsd(620, currency) + monthlySavingsToTuition * 1.4,
        monthlyNetDrift:
          monthlySavingsToTuition * 0.65 - convertFromUsd(28, currency),
        monthlyStdDev: convertFromUsd(95, currency),
        months: 5,
        runs: 1000,
        seed: 202612,
        shocks,
      }),
    [currency, monthlySavingsToTuition, shocks]
  );

  const survivalStatus: RunwayStatus =
    mcResult.survivalProbability >= 80
      ? "on_track"
      : mcResult.survivalProbability >= 55
        ? "tight"
        : "at_risk";
  const survivalMeta = RUNWAY_STATUS_VISUALS[survivalStatus];
  const survivalLabel =
    survivalStatus === "on_track"
      ? "Resilient"
      : survivalStatus === "tight"
        ? "Fragile"
        : "High risk";

  const animKey = `${currency}-${monthlySavingsToTuition}-${shocks
    .map((s) => `${s.id}:${s.active ? 1 : 0}`)
    .join(",")}`;

  return (
    <div className="space-y-6">
      {/* Top Card: Tuition & Aid Comparator (GradBuddy Track) */}
      <section className="w-card p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-lg font-semibold">
              How your year of college gets paid
            </h1>
            <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
              {aidPackage.schoolName} · Total annual cost:{" "}
              <strong className="tabular-nums" style={{ color: "var(--text)" }}>
                {formatCurrency(totalCost, currency, { forceWhole: true })}
              </strong>
            </p>
          </div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium border"
            style={{
              background: gbPlan ? "var(--good-tint)" : "var(--surface-subtle)",
              color: gbPlan ? "var(--good)" : "var(--text-muted)",
              borderColor: gbPlan ? "var(--good)" : "var(--border)",
            }}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: "var(--good)" }}
              aria-hidden="true"
            />
            {gbPlan ? "GradBuddy Plan API · Live" : educationCostProvider.providerName}
          </span>
        </div>

        {/* Live GradBuddy Plan API Lookup Form */}
        <form
          onSubmit={handleFetchGradBuddyPlan}
          className="p-4 border space-y-3"
          style={{
            background: "var(--surface-subtle)",
            borderColor: "var(--border)",
            borderRadius: "16px",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold">
              <Sparkles
                className="h-3.5 w-3.5"
                style={{ color: "var(--good)" }}
                aria-hidden="true"
              />
              <span>Fetch real US college plan via GradBuddy Plan API</span>
            </div>
            <span className="text-[12px]" style={{ color: "var(--text-muted)" }}>
              plan.gradbuddy.io · sends your monthly savings as student contribution
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-[13px]">
            <div className="sm:col-span-2 relative flex items-center">
              <select
                aria-label="State"
                value={gbState}
                onChange={(e) => setGbState(e.target.value)}
                className="w-input w-full appearance-none pl-3.5 pr-9 py-2 font-medium cursor-pointer"
              >
                {US_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="h-3.5 w-3.5 absolute right-3 pointer-events-none"
                style={{ color: "var(--text-muted)" }}
                aria-hidden="true"
              />
            </div>

            <div className="sm:col-span-4 relative flex items-center">
              <select
                aria-label="College"
                value={gbCollegeId}
                disabled={gbCollegesLoading || gbColleges.length === 0}
                onChange={(e) => setGbCollegeId(e.target.value)}
                className="w-input w-full appearance-none pl-3.5 pr-9 py-2 font-medium cursor-pointer truncate"
              >
                {gbCollegesLoading ? (
                  <option>Loading {gbState} colleges…</option>
                ) : gbColleges.length === 0 ? (
                  <option value="174066">University of Minnesota-Twin Cities</option>
                ) : (
                  gbColleges.map((c) => (
                    <option key={c.unitId} value={c.unitId}>
                      {c.name}
                    </option>
                  ))
                )}
              </select>
              <ChevronDown
                className="h-3.5 w-3.5 absolute right-3 pointer-events-none"
                style={{ color: "var(--text-muted)" }}
                aria-hidden="true"
              />
            </div>

            <div className="sm:col-span-2 relative flex items-center">
              <select
                aria-label="Major"
                value={gbMajor}
                onChange={(e) => setGbMajor(e.target.value)}
                className="w-input w-full appearance-none pl-3.5 pr-9 py-2 font-medium cursor-pointer truncate"
              >
                {COMMON_MAJORS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="h-3.5 w-3.5 absolute right-3 pointer-events-none"
                style={{ color: "var(--text-muted)" }}
                aria-hidden="true"
              />
            </div>

            <div className="sm:col-span-2 relative flex items-center">
              <span
                className="absolute left-3 text-[12px] font-semibold pointer-events-none"
                style={{ color: "var(--text-muted)" }}
              >
                $
              </span>
              <input
                type="number"
                min={0}
                step={2000}
                aria-label="Family annual income in USD"
                title="Family annual income (USD)"
                value={gbFamilyIncome}
                onChange={(e) => setGbFamilyIncome(Math.max(0, Number(e.target.value) || 0))}
                className="w-input w-full pl-6 pr-3 py-2 font-medium"
              />
            </div>

            <button
              type="submit"
              disabled={gbLoading}
              className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold transition-opacity hover:opacity-95 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[var(--good)]"
              style={{
                background: "var(--good)",
                color: "var(--surface)",
              }}
            >
              {gbLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Loading…</span>
                </>
              ) : (
                <span>Get Plan</span>
              )}
            </button>
          </div>

          {gbError && (
            <p
              role="status"
              aria-live="polite"
              className="text-[13px] font-medium"
              style={{ color: "var(--risk-text)" }}
            >
              {gbError}
            </p>
          )}

          {gbPlan && (
            <div
              className="p-4 border flex flex-col md:flex-row md:items-center md:justify-between gap-3"
              style={{
                background:
                  gbPlan.outcomeKind === "no-plan"
                    ? "var(--risk-tint)"
                    : "var(--good-tint)",
                borderColor:
                  gbPlan.outcomeKind === "no-plan"
                    ? "var(--risk)"
                    : "var(--border)",
                borderRadius: "14px",
              }}
            >
              <div className="space-y-1">
                <div
                  className="text-[14px] font-semibold"
                  style={{
                    color:
                      gbPlan.outcomeKind === "no-plan"
                        ? "var(--risk-text)"
                        : "var(--good)",
                  }}
                >
                  {gbPlan.title}
                </div>
                <p className="text-[13px]" style={{ color: "var(--text)" }}>
                  {gbPlan.lead}
                </p>
                <div
                  className="text-[12px] tabular-nums"
                  style={{ color: "var(--text-muted)" }}
                >
                  Est. first-year salary ({gbPlan.major}):{" "}
                  <strong>
                    {formatCurrency(
                      convertFromUsd(gbPlan.startingSalaryUsd, currency),
                      currency,
                      { forceWhole: true }
                    )}
                    /yr
                  </strong>
                  {gbPlan.totalRepayCostUsd > 0 && (
                    <>
                      {" "}
                      · Recommended total repay:{" "}
                      <strong>
                        {formatCurrency(
                          convertFromUsd(gbPlan.totalRepayCostUsd, currency),
                          currency,
                          { forceWhole: true }
                        )}
                      </strong>{" "}
                      vs. minimum-only{" "}
                      <strong>
                        {formatCurrency(
                          convertFromUsd(gbPlan.minimumRepayCostUsd, currency),
                          currency,
                          { forceWhole: true }
                        )}
                      </strong>
                    </>
                  )}
                </div>
              </div>

              {gbPlan.planUrl && (
                <a
                  href={gbPlan.planUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold shrink-0 border transition-colors hover:border-[var(--good)]"
                  style={{
                    background: "var(--surface)",
                    borderColor: "var(--border)",
                    color:
                      gbPlan.outcomeKind === "no-plan"
                        ? "var(--risk-text)"
                        : "var(--good)",
                  }}
                >
                  <span>Open on GradBuddy</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </form>

        {/* School Aid Package Presets from EducationCostProvider */}
        {samplePackages.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="text-[13px] font-medium mr-1"
              style={{ color: "var(--text-muted)" }}
            >
              Compare package:
            </span>
            {samplePackages.map((pkg) => {
              const active = pkg.schoolName === aidPackage.schoolName;
              return (
                <button
                  key={pkg.schoolName}
                  type="button"
                  onClick={() => setAidPackage(pkg)}
                  aria-pressed={active}
                  className="w-chip px-3.5 py-1.5 text-[13px] font-medium"
                  style={
                    active
                      ? {
                          background: "var(--good)",
                          color: "var(--surface)",
                          borderColor: "var(--good)",
                          fontWeight: 600,
                        }
                      : undefined
                  }
                >
                  {pkg.schoolName}
                </button>
              );
            })}
          </div>
        )}

        {/* Stacked Aid Bar + Legend */}
        <div className="space-y-3">
          <div
            className="w-full h-5 rounded-full overflow-hidden flex gap-0.5 p-0.5"
            style={{ background: "var(--border)" }}
          >
            {parts.map((p) => (
              <div
                key={p.name}
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${Math.max(0, (p.val / totalCost) * 100).toFixed(1)}%`,
                  background: p.color,
                }}
              />
            ))}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {parts.map((p) => (
              <div
                key={p.name}
                className="p-3.5"
                style={{
                  background: "var(--surface-subtle)",
                  borderRadius: "14px",
                }}
              >
                <div className="flex items-center gap-2 text-[13px] font-medium">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ background: p.color }}
                  />
                  <span className="truncate">{p.name}</span>
                </div>
                <div className="font-display text-lg font-semibold mt-1">
                  {formatCurrency(p.val, currency, { forceWhole: true })}
                </div>
                <div
                  className="text-[13px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  {p.note}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* What-If Trade-Off Control */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t items-center"
          style={{ borderColor: "var(--border)" }}
        >
          <WarmSlider
            id="lab-savings"
            label="Monthly allowance savings toward tuition"
            value={monthlySavingsToTuition}
            min={0}
            max={saveMax}
            step={saveStep}
            currency={currency}
            unitSuffix="/mo"
            tone="income"
            baselineValue={baselineSave}
            minLabel={formatCurrency(0, currency, { forceWhole: true })}
            maxLabel={formatCurrency(saveMax, currency, { forceWhole: true })}
            onChange={setMonthlySavingsToTuition}
          />

          <div
            className="p-4 flex items-center justify-between gap-4 border"
            style={{
              background: "var(--good-tint)",
              borderColor: "var(--border)",
              borderRadius: "16px",
            }}
          >
            <div>
              <div
                className="text-[13px] font-medium"
                style={{ color: "var(--text-muted)" }}
              >
                {totalFourYearLoans > 0
                  ? "4-Year debt & interest avoided"
                  : "4-Year tuition cash cushion"}
              </div>
              <div
                className="font-display text-2xl font-semibold mt-0.5"
                style={{ color: "var(--good)" }}
              >
                {formatCurrency(
                  totalFourYearLoans > 0
                    ? debtAvoided.totalAvoided
                    : debtAvoided.extraCashCushion,
                  currency,
                  { forceWhole: true }
                )}
              </div>
              <div
                className="text-[13px] mt-0.5 tabular-nums"
                style={{ color: "var(--text-muted)" }}
              >
                {debtAvoided.extraCashCushion > 0 && totalFourYearLoans > 0
                  ? `Caps at full 4-yr loans + ${formatCurrency(
                      debtAvoided.extraCashCushion,
                      currency,
                      { forceWhole: true }
                    )} extra cash saved`
                  : `Includes ${formatCurrency(
                      debtAvoided.interestAvoided,
                      currency,
                      { forceWhole: true }
                    )} compounded interest avoided`}
              </div>
            </div>
            <span
              className="rounded-full px-3 py-1 text-[13px] font-semibold shrink-0 tabular-nums"
              style={{ background: "var(--surface)", color: "var(--good)" }}
            >
              {(aidPackage.unsubsidizedApr * 100).toFixed(1)}% APR
            </span>
          </div>
        </div>
      </section>

      {/* Bottom Grid: 1,000-Run Monte Carlo Survival Lab */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="w-card lg:col-span-4 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-base font-semibold">
                Surprise Shock Stress-Test
              </h2>
              <p
                className="text-[13px] mt-0.5"
                style={{ color: "var(--text-muted)" }}
              >
                Toggle real student emergencies to run 1,000 simulations
              </p>
            </div>

            <div className="space-y-2.5">
              {shocks.map((sh) => (
                <button
                  key={sh.id}
                  type="button"
                  onClick={() => toggleShock(sh.id)}
                  aria-pressed={sh.active}
                  className="w-full p-3.5 text-left flex items-center justify-between gap-3 border transition-colors focus-visible:outline-2 focus-visible:outline-[var(--good)]"
                  style={{
                    borderRadius: "16px",
                    background: sh.active
                      ? "var(--surface-subtle)"
                      : "var(--bg)",
                    borderColor: sh.active
                      ? "var(--text-muted)"
                      : "var(--border)",
                  }}
                >
                  <div>
                    <div className="text-[13px] font-semibold">{sh.name}</div>
                    <div
                      className="text-[13px] tabular-nums"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {formatCurrency(sh.cost, currency, { forceWhole: true })}{" "}
                      · {Math.round(sh.semesterProbability * 100)}% chance
                    </div>
                  </div>
                  <span
                    className="rounded-full px-2.5 py-1 text-[12px] font-semibold shrink-0"
                    style={{
                      background: sh.active
                        ? "var(--text)"
                        : "var(--surface)",
                      color: sh.active
                        ? "var(--surface)"
                        : "var(--text-muted)",
                    }}
                  >
                    {sh.active ? "Active" : "Off"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div
            className="p-5 space-y-2 border w-status-transition"
            style={{
              borderRadius: "18px",
              background: survivalMeta.tint,
              borderColor:
                survivalStatus === "on_track"
                  ? "var(--border)"
                  : survivalMeta.borderAccent,
            }}
          >
            <div
              className="text-[13px] font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              Semester survival probability
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="font-display text-4xl font-semibold">
                {mcResult.survivalProbability >= 100
                  ? ">99%"
                  : `${mcResult.survivalProbability}%`}
              </div>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold"
                style={{
                  background: "var(--surface)",
                  color: survivalMeta.textColor,
                }}
              >
                <StatusIcon
                  status={survivalStatus}
                  className="h-3.5 w-3.5 shrink-0"
                />
                <span>{survivalLabel}</span>
              </span>
            </div>
            <div
              className="text-[13px]"
              style={{ color: "var(--text-muted)" }}
            >
              {mcResult.runs.toLocaleString()} seeded runs · &lt;50ms client-side
            </div>
          </div>
        </div>

        <MonteCarloFanChart
          result={mcResult}
          currency={currency}
          animationKey={animKey}
        />
      </section>

      <MathExplainer
        title="How is this calculated? (Compounded Debt & 1,000-Run Monte Carlo)"
        items={[
          {
            label: "4-Year Debt & Interest Avoided",
            explanation:
              "Applies the future value of a monthly annuity over 48 months at the package's unsubsidized APR, showing both principal redirected from allowance and compounded interest avoided.",
          },
          {
            label: "Seeded 1,000-Run Simulation",
            explanation:
              "Uses a deterministic 32-bit LCG PRNG with Box-Muller Gaussian monthly variance so identical inputs always produce reproducible P10, P25, P50, P75, and P90 trajectories in under 50ms.",
          },
          {
            label: "Calibrated Semester Shocks",
            explanation:
              "Each active emergency shock converts its semester probability into an exact per-month trigger probability (1 - (1 - p)^(1/4)) and fires at most once per simulated semester.",
          },
        ]}
      />
    </div>
  );
}
