# PocketTerm

**Your semester, budgeted.**  
*A deterministic financial runway, allowance optimizer, and live GradBuddy college-cost workbench for students.*

Built for **Cosmo Hacks 2026** (**College+ Division** · **GradBuddy Track** · **Theme: Tech for Student & Community Life**).

> **Live Demo:** https://pocket-term.vercel.app/  
> **GitHub Repository:** https://github.com/adr1anwashere/PocketTerm  
> **Demo Video:** *(Add your 2–3 minute demo video URL here — remember to state "College+" at 0:00)*

---

## The Problem

Generic personal finance apps assume a smooth biweekly paycheck. College students live in a completely different financial reality:
1. **The Week 1–2 Overspend Cliff:** Overspending early in the month and running dry by Week 3–4.
2. **No Real "Safe-to-Spend Today" Number:** Fixed bills, subscriptions, and upcoming academic spikes blur together.
3. **Lumpy Semester Cash Flows:** Monthly allowances and lump-sum financial aid drops collide with tuition installments, textbooks, and exam spikes.
4. **Disconnected Education Financing:** Daily budgeting is completely detached from multi-year tuition, grants, and compounding student loan decisions.

## What PocketTerm Does

PocketTerm is a **zero-signup, deterministic SaaS financial workbench**—never an LLM chatbot wrapper. Every financial calculation runs locally in pure TypeScript in milliseconds, paired with a **live GradBuddy Plan API integration** for real US college costs and repayment plans:

1. **Allowance & Safe-to-Spend Optimizer (`/app`):**
   - State-driven **"You can spend today"** hero card using relative-pace thresholds so status (`On track` / `Tightening` / `Cash may run out`) stays consistent across `USD`, `SGD`, `EUR`, and `IDR`.
   - **Hybrid Typeable Sliders (`WarmSlider`) & Editable `DayStepper`:** Drag or click to type exact values (lenient locale parsing for `4.800.000`, `4,800,000`, `$1,200.50`), with baseline delta readouts (`+Rp 200.000 vs. default`), out-of-range support, and 44px touch targets.
   - **Floor-First Priority Constraint Solver** protecting essentials before distributing surplus by 1–5 priority weights.
   - **Day-Aware Week 1–4 Burn Pace Chart** comparing actual trajectory vs. ideal linear pace with a computed `"X days ahead/behind pace"` badge.
   - **Percentage-Based "Can I Buy This?" Simulator** (`< 5%` fits, `5–15%` careful, `> 15%` hurts) with quick-pick chips and instant `"Daily room: old → new"` verdicts.
2. **16-Week Semester Cash-Flow Runway (`/app/runway`):**
   - Full-width **annotated 16-week area chart** highlighting major spikes/dips (`W1 Aid Drop`, `W6 Tuition #1`, `W12 Tuition #2`) alongside 3 quick stats (**Lowest balance**, **Tightest week**, **Projected ending balance**).
   - Detects every **Cash-Crunch Week (`< 0`)** and solves the **exact per-week max monthly sinking fund** required to clear every shortfall—with a 1-click **"Apply reserve fix"** button and custom event editor.
3. **Tuition, Aid & 1,000-Run Monte Carlo Risk Lab (`/app/lab`):**
   - **Live GradBuddy Plan API (`plan.gradbuddy.io`):** Pick any US state, real college (`GET /v1/colleges`), major, and family income to run `POST /v1/plan` (sending your monthly allowance savings as `student_employment_contribution`), returning real annual costs, grants, Year-1 loans, estimated starting salary, recommended repayment plan, and a live **"Open on GradBuddy ↗"** co-branded plan link—with offline baseline packages as a fallback.
   - **Capped 4-Year Debt Avoided Calculator:** Computes principal + compounded unsubsidized interest avoided strictly capped at actual 4-year loans, showing any overflow transparently as extra cash saved.
   - **1,000-Run Seeded Monte Carlo Simulator:** Runs Box-Muller Gaussian variance + calibrated semester shocks in `< 50ms`, rendering a **P10 / P25 / P50 / P75 / P90** fan chart with compact currency ticks and plain-language takeaway.
4. **Warm Finance Design System & Data Portability:**
   - Single-row sticky header with unified **Currency (`USD`/`SGD`/`EUR`/`IDR`)**, single-button **Light / Dark / System** theme cycle, and **Profile** menu (1-click student personas, **JSON/CSV Backup**, and confirmed **Reset data**).
   - Warm linen (`#F8F4EC`) & warm charcoal (`#17140F`) tokens, `Fraunces` tabular display numerals, `DM Sans` UI typography, custom geometric Pocket SVG mark, and inline **"How is this calculated?"** math explainers on every tab.

---

## Architecture

```text
src/
├── engine/                   # Pure TypeScript financial math (ZERO React/DOM deps)
│   ├── types.ts              # Strict domain models
│   ├── currency.ts           # USD/SGD/EUR/IDR formatting, compact ticks, SLIDER_BOUNDS, lenient parsing
│   ├── optimizer.ts          # Relative-pace RunwayStatus, floor-first solver, %-based purchase evaluator
│   ├── runway.ts             # 16-week lumpy cash-flow & exact per-week max sinking-fund solver
│   ├── montecarlo.ts         # Seeded LCG + Box-Muller 1,000-run simulator & capped 4-yr debt calculator
│   ├── presets.ts            # 1-click realistic student personas & proportional currency scaling
│   ├── io.ts                 # Validated JSON backup/restore & CSV exporter
│   └── __tests__/            # 23 Vitest unit tests + <50ms Monte Carlo benchmark
├── adapters/
│   └── gradbuddy.ts          # Live GradBuddy Plan API client + offline baseline fallback
├── app/
│   ├── api/gradbuddy/
│   │   ├── colleges/route.ts # Cached GET proxy to https://plan.gradbuddy.io/v1/colleges
│   │   └── plan/route.ts     # POST proxy to https://plan.gradbuddy.io/v1/plan (partner: "pocketterm")
│   ├── page.tsx              # Landing page with masked 24px warm grid, live preview & 3-step strip
│   └── app/                  # Workbench routes (/app, /app/runway, /app/lab)
├── store/
│   └── PocketTermContext.tsx # Local-first React state + localStorage persistence
└── components/               # Modular Warm Finance UI (brand, layout, landing, optimizer, runway, lab)
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Run TypeScript strict typecheck
npm run typecheck

# Run all 23 unit tests & <50ms Monte Carlo benchmark
npm test

# Build production bundle
npm run build
```

---

## How AI Was Used (Transparent Disclosure)

In accordance with Cosmo Hacks 2026 rules, AI coding and product-strategy assistance was used transparently during development for:
- Brainstorming product scope, analyzing rubric alignment, and drafting the phased engineering blueprint (`blueprint.md`, `agent.md`).
- Assisting with TypeScript scaffolding, Warm Finance CSS token iteration, hybrid slider accessibility, SVG chart layout, GradBuddy API proxy wiring, and Vitest test authoring.
- Catching and verifying edge cases (including the per-week max sinking-fund formula in `src/engine/runway.ts`, relative-pace status thresholds across currencies in `src/engine/optimizer.ts`, and capped 4-year loan debt math in `src/engine/montecarlo.ts`).

All product decisions, design direction, architecture choices, financial formulas, and final code were reviewed, tested, and understood by the project author. Every financial calculation in PocketTerm is **100% deterministic TypeScript** (plus live GradBuddy Plan API calls on demand) with zero runtime LLM calls.
