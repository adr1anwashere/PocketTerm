# PocketTerm

**Your semester, budgeted.**  
*A deterministic financial runway & allowance optimization workbench for college students.*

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

PocketTerm is a **zero-signup, deterministic SaaS financial workbench**—never an LLM chatbot wrapper. Every calculation runs locally in pure TypeScript in milliseconds with zero hallucinations:

1. **Allowance & Safe-to-Spend Optimizer (`/app`):**
   - State-driven **"You can spend today"** hero card that dynamically rebalances Weeks 3–4 when you overspend early.
   - **Floor-First Priority Constraint Solver** protecting essentials before distributing surplus by 1–5 priority weights.
   - **Week 1–4 Burn Pace Chart** comparing actual trajectory vs. ideal linear pace with a computed `"X days ahead/behind pace"` indicator.
   - **Currency-Aware "Can I Buy This?" Simulator** with locale-formatted inputs (`45000` / `45.000` / `45,000`), quick-pick chips, and instant `"Daily room: old → new"` verdicts.
2. **16-Week Semester Cash-Flow Runway (`/app/runway`):**
   - Models monthly allowances, part-time shifts, and toggleable lumpy academic events (scholarships, aid drops, tuition installments, books) across 16 weeks.
   - Detects every **Cash-Crunch Week (`< 0`)** and solves the **exact monthly sinking fund** required to clear every shortfall—with a 1-click **"Apply reserve fix"** button.
3. **Tuition, Aid & 1,000-Run Monte Carlo Risk Lab (`/app/lab`):**
   - Apples-to-apples breakdown of **Grants & Scholarships**, **Subsidized Loans**, **Unsubsidized Loans**, and **Out-of-Pocket Gap** behind a clean `EducationCostProvider` adapter ready for the **GradBuddy API**.
   - Computes **4-year principal + compounded interest avoided** when monthly allowance savings are redirected toward tuition.
   - Runs **1,000 seeded Box-Muller Gaussian + calibrated semester shock simulations** in `< 50ms` client-side, rendering a **P10 / P25 / P50 / P75 / P90** survival fan chart.
4. **Multi-Currency, Warm Finance & Data Portability:**
   - Native **`USD`, `SGD`, `EUR`, and `IDR`** formatting and realistic 1-click student personas (*US Undergrad*, *Jakarta College Student*, *Exchange Student*).
   - 3-state **Light / Dark / System** Warm Finance theme (`Fraunces` + `DM Sans`, tabular numerals, warm traffic-light icons).
   - 100% local-first `localStorage` persistence + **JSON backup/restore** and **CSV spreadsheet export**.

---

## Architecture

```text
src/
├── engine/                 # Pure TypeScript financial math (ZERO React/DOM deps)
│   ├── types.ts            # Strict domain models
│   ├── currency.ts         # USD, SGD, EUR, IDR formatting, compact ticks, locale parsing
│   ├── optimizer.ts        # RunwayStatus, floor-first priority solver, purchase evaluator
│   ├── runway.ts           # 16-week lumpy cash-flow & exact per-week max sinking-fund solver
│   ├── montecarlo.ts       # Seeded LCG + Box-Muller 1,000-run simulator & 4-yr debt calculator
│   ├── presets.ts          # 1-click realistic student personas & currency scaling
│   ├── io.ts               # Validated JSON backup/restore & CSV exporter
│   └── __tests__/          # 22 Vitest unit tests + <50ms Monte Carlo benchmark
├── adapters/
│   └── gradbuddy.ts        # EducationCostProvider interface (offline baseline + GradBuddy API ready)
├── store/
│   └── PocketTermContext.tsx # Local-first React state + localStorage persistence
├── components/             # Modular Warm Finance UI (brand, layout, landing, optimizer, runway, lab)
└── app/                    # Next.js App Router pages (/, /app, /app/runway, /app/lab)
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

# Run all 22 unit tests & <50ms Monte Carlo benchmark
npm test

# Build production bundle
npm run build
```

---

## How AI Was Used (Transparent Disclosure)

In accordance with Cosmo Hacks 2026 rules, AI coding and product-strategy assistance was used transparently during development for:
- Brainstorming product scope, analyzing rubric alignment, and drafting the phased engineering blueprint (`blueprint.md`, `agent.md`).
- Assisting with TypeScript scaffolding, Warm Finance CSS token iteration, SVG chart layout, and Vitest test authoring.
- Catching and verifying edge cases (such as the per-week max sinking-fund formula in `src/engine/runway.ts` and multi-currency IDR input parsing in `src/engine/currency.ts`).

All product decisions, design direction, architecture choices, financial formulas, and final code were reviewed, tested, and understood by the project author. Every financial calculation in PocketTerm is **100% deterministic TypeScript** with zero runtime LLM calls.
