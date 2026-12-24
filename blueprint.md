# BLUEPRINT.md — Product Specification & Multi-Phase Development Plan

> **Product Name:** PocketTerm  
> **Tagline:** The Financial Runway & Allowance Optimization Workbench for College Students  
> **Target Event:** Cosmo Hacks 2026 (Dec 19, 2026 – Jan 18, 2027)  
> **Division & Tracks:** College+ Main Division (\$400/\$200/\$100) · GradBuddy Best Overall (\$200) · Best Technical Implementation

---

## 1. Executive Summary & Strategic Fit

### The Problem
Generic personal finance apps (Mint, YNAB, spreadsheets) assume a steady biweekly paycheck. College students live in a completely different financial reality:
1. **The Week 1–2 Overspend Cliff:** Students receive a monthly allowance, overspend in the first two weeks, and hit a dry spell by Week 3–4.
2. **No Real "Safe-to-Spend Today" Number:** Fixed bills, subscriptions, and upcoming academic expenses blur together, leaving students guessing what they can safely spend today.
3. **Lumpy Semester Cash Flows & Surprise Spikes:** Tuition installments, textbooks, lab fees, and social/exam spikes collide with lump-sum scholarships, financial aid, and irregular part-time shifts.
4. **Disconnected Education Financing:** Daily budgeting is completely detached from multi-year tuition, grants, and student loan decisions.

### The Solution
**PocketTerm** is a fast, deterministic, multi-currency financial workbench built specifically for college students. Instead of an LLM chat wrapper, it combines:
- A **Weighted Constraint Allowance Optimizer** with dynamic daily/weekly rebalancing,
- A **16-Week Academic Cash-Flow Runway** with automatic crunch-week detection, and
- A **Tuition, Aid & 1,000-Run Monte Carlo Risk Lab** designed with a drop-in **GradBuddy API** adapter.

### Cosmo Hacks Rubric Alignment
| Criterion (20 pts each) | How PocketTerm Scores High |
| :--- | :--- |
| **Impact & Theme Fit *(Tie-Breaker)*** | Solves a concrete, personally lived student problem across daily allowance survival and paying for college. |
| **Technical Implementation** | Pure TS deterministic math engine (constraint optimizer, lumpy cash-flow solver, seeded 1,000-run Monte Carlo), unit-tested with Vitest, clean API adapter layer. |
| **Functionality** | Zero-friction live Vercel deployment, local-first persistence, 1-click multi-currency personas (`USD`, `SGD`, `EUR`, `IDR`), CSV/JSON import/export. |
| **Creativity** | Bridges day-to-day student allowance survival with academic-calendar cash flow and quantitative risk modeling in one unified workbench. |
| **Presentation** | Tabular fintech UI, live interactive sliders & Recharts visualizations, crisp 2–3 min demo video stating **College+** upfront. |
| **Workshop Bonus (+21 pts)** | Submit verified recording takeaways for all 7 workshops before Jan 18, 2027 @ 4:00 PM CST. |

---

## 2. Page Flow, Routes & Theming

### Route & Page Flow
```text
/ (Landing Page)
├── Navbar: Brand · How It Works · Modules · Theme Toggle [Light | Dark | System] · [Launch Workbench →]
├── Hero: "Stop running out of allowance in Week 3." + Start Fresh (/app) + 1-Click Demo Persona Launchers:
│   ├── /app?persona=us-undergrad     (Alex — US Undergrad, USD)
│   ├── /app?persona=jakarta-student  (Raka — Jakarta College Student, IDR)
│   └── /app?persona=exchange-student (Mei — Exchange Student, SGD / EUR)
├── 3-Pillar Preview Strip: Allowance Optimizer · 16-Week Runway · Tuition & 1,000-Run Monte Carlo Lab
└── Footer: Deterministic Math · Multi-Currency · Cosmo Hacks 2026 · AI Transparency

/app/* (Interactive Workbench Shell — Persistent Top Bar)
├── Global Controls: Logo (→ /) · Tab Nav · Persona Switcher · Currency [USD|SGD|EUR|IDR] · Theme [Light|Dark|System] · Export/Import
├── /app          (Hero Tab): Allowance & Safe-to-Spend Optimizer
├── /app/runway   (Tab 2):    16-Week Semester Cash-Flow Runway
└── /app/lab      (Tab 3):    Tuition, Aid & Monte Carlo Risk Lab
```

### Theme & Visual Design System — **Warm Finance** (`Light` · `Dark` · `System`)
- **3-Way Segmented Toggle** (Sun / Moon / Monitor icon) accessible from both the Landing Page (`/`) navbar and the Workbench (`/app/*`) top bar.
- **`System` (Default):** Automatically tracks OS preference (`prefers-color-scheme`) and updates live if the OS theme changes.
- **`Light` Tokens (No pure white, pure black, or cool grays):**
  - `--bg: #F8F4EC` · `--surface: #FFFDF8` · `--surface-subtle: #F2ECE0` · `--border: #E8E1D3`
  - `--text: #1F1A14` · `--text-muted: #6A6256` (`>= 4.5:1` contrast)
  - `--good: #1F5C3A` · `--good-tint: #EEF3E6` · `--caution: #C98A1B` · `--risk: #B5502F`
  - `--radius: 22px` · `--shadow: 0 2px 12px rgba(60, 40, 20, 0.08)` (warm brown-tinted)
- **`Dark` Tokens (Warm charcoal, not blue-black):**
  - `--bg: #17140F` · `--surface: #201C15` · `--surface-subtle: #2A241B` · `--border: #3B3327`
  - `--text: #F3EEE4` · `--text-muted: #B8AC99` (`>= 4.5:1` contrast)
  - `--good: #5BB383` · `--good-tint: #1B2920` · `--caution: #E5A93B` · `--risk: #E07A57`
- **Typography & Shape Craft:**
  - `Fraunces` (serif) for big KPI numbers & card/section headings + `DM Sans` for UI & captions (`>= 13px`), with `tabular-nums` on every financial figure.
  - Consistent `22px` card radius, pill-shaped buttons/tabs/badges, warm sand/forest sliders with min/max track-end labels, and warm traffic-light status icons (check, alert triangle, warning circle) so status never depends on color alone.
  - **Atmospheric Canvas:** Whisper-subtle inline SVG paper grain (`~3.5–4.5%` opacity) layered over `--bg` with soft radial sage (`--good`) and warm honey (`--caution`) ambient washes so the background feels like tactile warm linen/espresso cardstock without competing with financial data.

---

## 3. Core Product Architecture (3 Connected Views)

### View 1 (Hero): Allowance & Safe-to-Spend Optimizer
*The flexible daily/weekly driver built around the student's monthly allowance.*
- **Inputs:**
  - Monthly allowance + optional part-time income / monthly aid stipend.
  - Fixed monthly obligations (rent/dorm, transit, phone/subscriptions).
  - Upcoming one-off spikes this month (textbooks, lab fees, events).
  - Priority weights (`1–5`) across flexible categories: **Food**, **Study/Tools**, **Social/Life**, **Emergency Buffer**, **Tuition/Savings**.
- **Engine Outputs (`src/engine/optimizer.ts`):**
  - **Safe-to-Spend Today** and **Safe-to-Spend This Week** headline KPIs.
  - **Optimal Category Allocation** respecting minimum floors and priority weights.
  - **Dynamic Week 1–2 Overspend Rebalancer:** Log actual spending (or drag the "spent so far" day slider) → immediately recalculates remaining daily safe-to-spend for the rest of the month and flags if you're on track for a Week 4 cliff.
  - **"Can I Buy This?" Quick Simulator:** Type a hypothetical purchase (e.g., \$45 dinner or Rp 250.000 concert ticket) → instantly see the exact impact on your daily safe-to-spend and end-of-month buffer.

### View 2: 16-Week Semester Cash-Flow Runway
*Models lumpy academic inflows vs. outflows across a full semester.*
- **Inputs:** Recurring monthly allowance, part-time weekly hours/wage, lump-sum aid/scholarship drops (by week), tuition installments, textbook/exam spikes.
- **Engine Outputs (`src/engine/runway.ts`):**
  - **16-Week Projected Balance Chart** (Recharts area/line chart with zero-line threshold).
  - **Automatic Cash-Crunch Detector:** Highlights exact weeks where projected balance dips below zero or below the student's safety floor.
  - **Sinking-Fund Recommendation:** Exact amount to reserve per month to eliminate all crunch weeks.

### View 3: Tuition, Aid & Monte Carlo Risk Lab *(GradBuddy Track)*
*Connects daily optimization to paying for college and surviving unexpected shocks.*
- **Tuition & Aid Comparator (`src/adapters/gradbuddy.ts`):**
  - Breaks down **Cost of Attendance** into **Grants/Scholarships (free)**, **Subsidized Loans**, **Unsubsidized/Private Loans**, and **Out-of-Pocket Gap**.
  - Interactive **"What-If" Trade-Off Controls:** Shift monthly savings from View 1 or add part-time hours → instantly see 4-year debt reduction and interest saved.
  - Clean `EducationCostProvider` adapter ready to wire directly into the **GradBuddy API** once Discord documentation is retrieved.
- **1,000-Run Monte Carlo Survival Simulator (`src/engine/montecarlo.ts`):**
  - Models monthly spending variance + low-probability shock events (e.g., broken laptop, medical bill, sudden fee hike).
  - Renders a **P10 / P50 / P90 Fan Chart** and **Semester Survival Probability (%)** in `< 50ms`.

### Multi-Currency & 1-Click Student Personas
- **Currencies:** `USD ($)` (default), `SGD (S$)`, `EUR (€)`, `IDR (Rp)` with proper `Intl.NumberFormat` rules (0 decimals for IDR).
- **Built-in Demo Personas:**
  1. **Alex — US Undergrad (`USD`):** \$650/mo allowance + 8 hrs/wk campus job + financial aid package + tuition gap.
  2. **Raka — Jakarta College Student (`IDR`):** Rp 3.500.000/mo allowance + boarding/kost + transit + semester book & project spikes.
  3. **Mei — Exchange Student (`SGD` / `EUR`):** Fixed monthly stipend + high rent ratio + travel/living trade-offs.

---

## 4. Core Data Contracts (Summary)

```ts
export type CurrencyCode = 'USD' | 'SGD' | 'EUR' | 'IDR';

export interface MonthlyProfile {
  currency: CurrencyCode;
  monthlyAllowance: number;
  partTimeMonthlyIncome: number;
  currentDayOfMonth: number;       // 1..30
  daysInMonth: number;             // 28..31
  fixedCosts: Array<{ id: string; name: string; amount: number }>;
  upcomingSpikes: Array<{ id: string; name: string; amount: number; week: number }>;
  categories: Array<{
    id: string;
    name: string;
    minFloor: number;
    priorityWeight: number;        // 1..5
    spentSoFar: number;
  }>;
}
```
*(Full schemas for `SemesterEvent`, `AidPackage`, `MonteCarloConfig`, and `EducationCostProvider` will be authored in `src/engine/types.ts` during Phase 0–1.)*

---

## 5. Multi-Phase Development Roadmap (26 Days: Dec 24 – Jan 18)

### Phase 0 — Foundation & Scaffolding *(Days 1–2: Dec 24–25)*
**Goal:** Establish a rock-solid Next.js + TypeScript + Tailwind + Vitest workspace with clean git history.
- **Deliverables:**
  - Initialize Next.js (App Router) + TypeScript (`strict: true`) + Tailwind CSS + `next-themes` + Recharts + Lucide icons + Vitest.
  - Configure 3-state theme system (`Light` / `Dark` / `System`) with zero-flash hydration and semantic CSS variables for light & dark surfaces/charts.
  - Create folder structure (`src/engine/`, `src/adapters/`, `src/store/`, `src/components/`, `src/app/`).
  - Implement `src/engine/types.ts` and `src/engine/currency.ts` (`USD`, `SGD`, `EUR`, `IDR` formatting).
  - Initialize git repository and push initial clean commits to public GitHub repo.
  - **Admin parallel task:** Join Cosmo Hacks Discord, confirm Devpost registration (`College+` + country), and check GradBuddy API docs.
- **Exit Gate (DoD):** `npm run typecheck`, `npm test`, and `npm run build` all pass on the scaffolded app.

---

### Phase 1 — Deterministic Financial Engine & Unit Tests *(Days 3–6: Dec 26–29)*
**Goal:** Build and thoroughly test 100% of the core math before building complex UI.
- **Deliverables:**
  - `src/engine/optimizer.ts`: Weighted constraint allocation solver, Safe-to-Spend Today/Week calculator, Week 1–2 overspend dynamic rebalancer, and "Can I Buy This?" impact calculator.
  - `src/engine/runway.ts`: 16-week lumpy cash-flow simulator, crunch-week detector, and monthly sinking-fund solver.
  - `src/engine/montecarlo.ts`: Seeded PRNG 1,000-run stochastic simulator computing P10/P50/P90 trajectories and survival probability in `< 50ms`.
  - `src/engine/presets.ts`: Realistic 1-click personas for `USD`, `SGD`, `EUR`, and `IDR`.
  - `src/engine/__tests__/*.test.ts`: Comprehensive Vitest suite covering normal cases, deficits, zero-day boundaries, IDR large-integer precision, and deterministic Monte Carlo reproducibility.
- **Exit Gate (DoD):** 100% unit tests passing, `< 50ms` Monte Carlo benchmark verified, zero UI/React imports inside `src/engine/`.

---

### Phase 2 — Hero View UI: Allowance & Safe-to-Spend Optimizer *(Days 7–12: Dec 30–Jan 4)*
**Goal:** Ship a crisp, responsive, interactive SaaS workbench for the primary allowance optimization workflow.
- **Deliverables:**
  - **Landing Page (`/`):** Crisp fintech hero, 3-pillar feature showcase, 1-click Demo Persona launch cards, and global Theme (`Light`/`Dark`/`System`) + Currency switcher.
  - **Workbench Shell (`/app`):** Clean top navigation (`Optimizer` · `Semester Runway` · `Tuition & Risk Lab`), Currency Switcher (`USD`/`SGD`/`EUR`/`IDR`), 1-Click Persona Switcher, and Theme Toggle.
  - `src/store/`: React state + `localStorage` persistence + reset-to-preset support.
  - Hero KPI strip: **Safe-to-Spend Today**, **Safe-to-Spend This Week**, **Projected Month-End Buffer**, and **Runway Health Status** (On Track / Caution / Cliff Risk).
  - Interactive controls: Allowance & income inputs, Fixed Costs & Upcoming Spikes manager, Category Priority Sliders with live optimal allocation breakdown chart.
  - **Dynamic Rebalancer & "Can I Buy This?" Simulator** widget showing real-time impact on Weeks 3–4.
- **Exit Gate (DoD):** Full Hero View works smoothly on desktop & mobile across all 4 currencies with zero console errors and instant slider responsiveness.

---

### Phase 3 — Semester Runway & Tuition/Aid + Monte Carlo Lab *(Days 13–17: Jan 5–9)*
**Goal:** Complete the academic-calendar runway and GradBuddy-aligned education financing & risk lab.
- **Deliverables:**
  - **Tab 2 (Semester Runway):** Interactive 16-week Recharts balance timeline, Crunch-Week alert banner with sinking-fund fix, and editable semester inflow/outflow event table.
  - **Tab 3 (Tuition & Risk Lab):**
    - Cost of Attendance & Aid Breakdown comparator (Grants vs. Subsidized vs. Unsubsidized vs. Gap) connected to View 1's monthly savings.
    - Wire `src/adapters/gradbuddy.ts` to the live **GradBuddy API** (if available from Discord) with graceful fallback to built-in datasets.
    - Interactive **Monte Carlo Survival Lab**: shock toggles (broken laptop, medical bill, fee hike), variance slider, and Recharts P10/P50/P90 fan chart + survival probability gauge.
- **Exit Gate (DoD):** All 3 views share unified state cleanly; GradBuddy adapter tested; `npm test` and `npm run build` pass cleanly.

---

### Phase 4 — SaaS Polish, Import/Export & Production Deploy *(Days 18–22: Jan 10–14)*
**Goal:** Elevate the app from "working prototype" to "shipped SaaS product."
- **Deliverables:**
  - **JSON/CSV Export & Import** so students can back up or load their budget/expenses.
  - UX & visual polish: `tabular-nums`, empty states, inline tooltips explaining the math ("How is this calculated?"), keyboard accessibility, mobile responsiveness check.
  - End-to-end QA across all 4 currencies and all 3 personas (verify no `NaN`, no chart overflow on `IDR` millions, clean deficit warnings).
  - Deploy live production app to **Vercel** and verify live URL performance.
- **Exit Gate (DoD):** Live Vercel URL verified on desktop and mobile; zero TypeScript/lint/runtime errors.

---

### Phase 5 — Hackathon Packaging, Bonuses & Submission *(Days 23–26: Jan 15–18)*
**Goal:** Maximize rubric score, secure workshop bonus points, and submit cleanly ahead of deadline.
- **Deliverables:**
  - **Workshop Bonus (+21 pts):** Watch remaining YouTube recordings and submit all 7 workshop takeaway forms before Jan 18 @ 4:00 PM CST.
  - **Repository Documentation (`README.md`):** Problem statement, architecture diagram, math engine explanation, local setup, live Vercel link, screenshots, and transparent **"How AI Was Used"** disclosure.
  - **2–3 Minute Demo Video:**
    - **0:00–0:10:** State division (**"College+"**) explicitly at the start + hook with the real monthly allowance problem.
    - **0:10–1:30:** Live walkthrough of Hero Optimizer (Week 1–2 overspend rebalancer + "Can I Buy This?" + IDR/USD switcher).
    - **1:30–2:20:** Semester Runway crunch-week detection + Tuition/Aid & 1,000-run Monte Carlo fan chart (GradBuddy alignment).
    - **2:20–2:50:** Architecture highlight (deterministic TS engine, unit tests, zero-wrapper design) + closing.
  - **Devpost Submission:** Complete writeup, screenshots, live URL, public GitHub URL, demo video link, and AI disclosure. Submit at least **12 hours before deadline** (target: Jan 18 evening GMT+7).
- **Exit Gate (DoD):** Submitted on Devpost, public repo verified, division stated in video, all workshop forms submitted.

---

## 6. Risk Register & Mitigations

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| GradBuddy API docs/keys unavailable or delayed | Medium | Build behind `EducationCostProvider` adapter with realistic built-in data; API is explicitly optional for eligibility and plugs in cleanly later. |
| Scope creep / over-engineering auth & database | High | Local-first `localStorage` + JSON/CSV import-export delivers instant judge demoability without backend deployment risk. |
| IDR large numbers breaking chart axes/layouts | Medium | Centralize formatting in `currency.ts` with compact notation (`Rp 3,5 jt` / `$1.2k`) on chart axes and full numbers in tooltips. |
| Missing mandatory eligibility detail | Critical | Pre-submission audit checklist: College+ stated in video start, Discord joined, Devpost division & country set, public GitHub repo with clean commit history. |
