# DOCUMENTATION — Phase 1: Deterministic Financial Engine & Unit Tests

> **Project:** PocketTerm — Financial Runway & Allowance Optimization Workbench for College Students  
> **Event:** Cosmo Hacks 2026 (College+ Division · GradBuddy Track)  
> **Phase Status:** Complete  
> **Date:** December 24, 2026  

---

## 1. Objectives Completed
- Implemented 100% of PocketTerm's deterministic financial math in pure TypeScript under `src/engine/` with **zero React, DOM, or network dependencies**.
- Built realistic 1-click student personas across `USD`, `IDR`, and `SGD` plus proportional currency conversion to `EUR` and any supported currency.
- Wrote a comprehensive Vitest unit test suite covering normal calculations, multi-currency consistency, edge cases (deficits, last day of month, 0% APR), deterministic Monte Carlo reproducibility, and `< 50ms` performance benchmarking.
- Caught and fixed a real mathematical edge case in the 16-week sinking-fund solver via unit testing before writing a single line of UI.

---

## 2. Engine Modules & Formulas Implemented

### `src/engine/optimizer.ts`
- **`getRunwayStatus(...)`:** Single source of truth for status (`on_track` | `tight` | `at_risk`) evaluated in USD-equivalent base units so thresholds behave identically across `USD`, `SGD`, `EUR`, and `IDR`:
  - `at_risk`: `remaining <= 0` OR `projectedMonthEndBuffer <= 0` OR `safeToSpendToday < $6/day` OR `paceDiffDays <= -4`
  - `tight`: `safeToSpendToday < $14/day` OR `paceDiffDays <= -2`
  - `on_track`: otherwise
- **`solveCategoryAllocations(...)`:** Priority-weighted constraint solver that protects category `minFloor` amounts first (scaling floors proportionally if the pool is tighter than total floors, and safely returning `0` on deficits without `NaN`), then distributes remaining surplus proportionally to `priorityWeight` (`1–5`).
- **`optimizeMonthlyAllowance(...)`:** Computes daily & weekly safe-to-spend, projected month-end buffer, 5-point Week 1–4 Burn Pace (`actual` vs. `ideal`), `paceDiffDays`, unified `RunwayStatus`, and category allocations.
- **`evaluatePurchase(...)`:** "Can I buy this?" simulator returning `fits` / `tight` / `hurt` / `exceeds`, old→new daily room, and delta.

### `src/engine/runway.ts`
- **`simulateSemesterRunway(...)`:** Models 16-week lumpy academic cash flows (monthly allowance + sinking fund arriving at Weeks 1, 5, 9, 13; weekly part-time pay minus weekly living burn; toggleable lumpy events like aid drops, tuition installments, and textbook spikes).
- **Exact Sinking-Fund Solver:** Computes the minimum monthly reserve required to guarantee `balance >= 0` across **every** week by taking `max(ceil(|balance_w| / depositsUpTo(w)))` over all deficit weeks. *(Unit testing caught an earlier single-trough approximation where Week 12 still dipped negative despite covering Week 16's deeper trough; switching to the exact per-week maximum eliminated all crunch weeks in verification.)*

### `src/engine/montecarlo.ts`
- **`runMonteCarloSimulation(...)`:** Seeded 32-bit LCG PRNG + Box-Muller Gaussian normal sampler running 1,000 semester trajectories with one-time calibrated shock events (`p_month = 1 - (1 - p_semester)^(1 / stepCount)`). Outputs `survivalProbability` (0–100%) and `p10`, `p25`, `p50`, `p75`, `p90` curves in `< 50ms`.
- **`calculateFourYearDebtAvoided(...)`:** Computes 48-month principal + compounded unsubsidized loan interest avoided when monthly allowance savings are redirected to tuition/loans.

### `src/engine/presets.ts` & `src/engine/index.ts`
- **`STUDENT_PERSONAS`:** Three realistic built-in personas:
  - `us-undergrad` (**Alex**, `USD`)
  - `jakarta-student` (**Raka**, `IDR`)
  - `exchange-student` (**Mei**, `SGD`)
- **`convertPersonaCurrency(...)`:** Proportionally scales any persona into `USD`, `SGD`, `EUR`, or `IDR` (rounding `IDR` cleanly to nearest `1,000`).
- **`src/engine/index.ts`:** Barrel export for clean imports in Phase 2–3 UI components.

---

## 3. Verification Results (Exit Gate)
| Check | Command | Result |
| :--- | :--- | :--- |
| Engine Isolation | `! grep -rni "from ['\"]react" src/engine/` | **PASS** (0 React/DOM imports in `src/engine/`) |
| TypeScript Strict Check | `npm run typecheck` | **PASS** (0 errors) |
| Unit Tests & Benchmark | `npm test` | **PASS** (5 files, 19/19 tests passed in 412ms; 1,000-run Monte Carlo well under `< 50ms`) |
| Production Build | `npm run build` | **PASS** (Compiled in 750ms; all 7 static routes prerendered) |

### Test Coverage Breakdown
- `src/engine/__tests__/currency.test.ts` — 5 tests
- `src/engine/__tests__/optimizer.test.ts` — 5 tests
- `src/engine/__tests__/runway.test.ts` — 3 tests
- `src/engine/__tests__/montecarlo.test.ts` — 4 tests (including `< 50ms` benchmark & seed determinism)
- `src/engine/__tests__/presets.test.ts` — 2 tests

---

## 4. Next Phase
- **Phase 2 — Hero View UI: Landing Page & Allowance Optimizer:** Build client store (`src/store/`) with `localStorage` persistence, the full Landing Page (`/`) with live interactive preview + 1-click persona launchers + masked 24px notebook grid, and the Hero Workbench (`/app`) wired to `src/engine/optimizer.ts`.
