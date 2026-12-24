# DOCUMENTATION — Phase 3: Semester Runway & Tuition/Aid + Monte Carlo Risk Lab

> **Project:** PocketTerm — Financial Runway & Allowance Optimization Workbench for College Students  
> **Event:** Cosmo Hacks 2026 (College+ Division · GradBuddy Track)  
> **Phase Status:** Complete  
> **Date:** December 24, 2026  

---

## 1. Objectives Completed
- Extended `PocketTermContext` with `addSemesterEvent(...)` and `setAidPackage(...)` so custom semester events and school aid package selections persist seamlessly in `localStorage`.
- Built **Tab 2 (`/app/runway` — 16-Week Semester Cash-Flow Runway)** with live crunch-week detection, a 1-click **"Apply reserve fix"** button, compact-tick 16-week area chart with terracotta crunch zones, and an interactive event ledger supporting custom events.
- Built **Tab 3 (`/app/lab` — Tuition, Aid & Monte Carlo Risk Lab)** wired to `educationCostProvider` (GradBuddy API-ready adapter), 4-year compounded debt-avoided calculator, clickable shock stress-test cards, and a full 1,000-run **P10 / P25 / P50 / P75 / P90** Monte Carlo fan chart.
- Verified all 3 workbench views share unified state cleanly across all 4 currencies (`USD`, `SGD`, `EUR`, `IDR`) and all 3 personas in both Light and Dark mode.

---

## 2. Files Created & Updated

### Store Extension
- `src/store/PocketTermContext.tsx` — Added `addSemesterEvent` (sorts automatically by week `1..16`) and `setAidPackage` to the persistent local-first store.

### Tab 2: 16-Week Semester Cash-Flow Runway (`/app/runway`)
- `src/components/runway/SemesterRunwayChart.tsx` — Inline SVG 16-week area chart with 4 compact currency Y-axis ticks (`formatCompactCurrency`), terracotta crunch zone below zero (`< 0`), rounded forest-green balance trajectory, and terracotta markers on negative weeks.
- `src/components/runway/RunwayWorkbench.tsx` — State-driven Crunch-Week Alert Banner with exact week list (e.g. `W6, W12`), recommended monthly sinking fund, 1-click **"Apply reserve fix"** CTA, warm sliders for Monthly Sinking Fund & Part-Time Campus Hours, toggleable lumpy semester event ledger, and inline **"+ Add event"** form.
- `src/app/app/runway/page.tsx` — Wired `/app/runway` to `WorkbenchShell` + `RunwayWorkbench`.

### Tab 3: Tuition, Aid & Monte Carlo Risk Lab (`/app/lab`)
- `src/components/lab/MonteCarloFanChart.tsx` — 1,000-run seeded fan chart with dynamic Y-axis domain (`[min(P10) - pad, max(P90) + pad]`, never forced to 0), 4 compact currency gridlines, layered sage P10–P90 and P25–P75 bands, dashed green P90 edge, bold rounded-cap P50 median line, dashed terracotta P10 edge, collision-safe right-hand end labels (`Best case P90`, `Median`, `Worst case P10`), and live plain-language takeaway sentence above the chart.
- `src/components/lab/LabWorkbench.tsx` — Tuition & Aid stacked bar comparator wired to `educationCostProvider.getSamplePackages(currency)` (1-click school presets + GradBuddy API-ready badge), Monthly Savings Toward Tuition slider computing exact 4-year principal + compounded interest avoided (`calculateFourYearDebtAvoided`), clickable Shock Stress-Test toggles (*Laptop Repair*, *Clinic/Dental Bill*, *Course/Lab Fee Hike*), and live Semester Survival Probability card (`Resilient` / `Fragile` / `High risk`).
- `src/app/app/lab/page.tsx` — Wired `/app/lab` to `WorkbenchShell` + `LabWorkbench`.

---

## 3. Verification Results (Exit Gate)
| Check | Command | Result |
| :--- | :--- | :--- |
| TypeScript Strict Check | `npm run typecheck` | **PASS** (0 errors) |
| Unit Tests | `npm test` | **PASS** (5 files, 19/19 tests passed in 250ms) |
| Production Build | `npm run build` | **PASS** (Compiled in 640ms; all 7 static routes prerendered) |

---

## 4. Next Phase
- **Phase 4 — SaaS Polish, Import/Export & Production Deploy:** Add JSON/CSV export & import, inline "How is this calculated?" math explainers, responsive/accessibility QA across all 4 currencies & 3 personas, and deploy live production build to Vercel.
