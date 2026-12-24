# Cosmo Hacks 2026 — Devpost Submission Kit & Demo Video Script

> **Project:** PocketTerm (`Your semester, budgeted.`)  
> **Live App:** https://pocket-term.vercel.app/  
> **GitHub Repo:** https://github.com/adr1anwashere/PocketTerm  
> **Division:** **College+** *(MUST be stated at the very start of the demo video!)*  
> **Tracks:** College+ Main Division · GradBuddy Best Overall · Best Technical Implementation  
> **Submission Deadline:** Jan 18, 2027 @ 4:00 PM CST (**Jan 19, 2027 @ 5:00 AM GMT+7**)

---

## 1. Copy-Paste Devpost Writeup

### Inspiration
As a college student living on a monthly allowance, I kept running into the exact same cycle: overspending in Weeks 1–2, getting blindsided by a textbook or lab fee spike, and scrambling to survive Week 4—while having no clear picture of how my day-to-day spending connected to semester tuition installments or student loans. Generic budgeting apps assume a steady biweekly salary and break down completely on an academic calendar. I built **PocketTerm** to solve that exact problem with deterministic financial math and a live **GradBuddy Plan API** integration—never another LLM chatbot wrapper.

### What it does
PocketTerm is a fast, zero-signup, multi-currency financial workbench built around three connected views:
1. **Allowance & Safe-to-Spend Optimizer (`/app`):** Computes your real daily and weekly safe-to-spend, dynamically rebalances Weeks 3–4 if you overspend early, allocates remaining cash using a floor-first priority constraint solver, and lets you drag **or type** exact numbers into hybrid sliders (`USD`, `SGD`, `EUR`, `IDR`). Includes a percentage-based **"Can I buy this?"** simulator (`<5%` fits, `5–15%` careful, `>15%` hurts) and an editable **Day Stepper** to simulate any day of the month.
2. **16-Week Semester Cash-Flow Runway (`/app/runway`):** Models lumpy student inflows (monthly allowance, financial aid/scholarship drops, part-time shifts) against tuition installments and exam spikes on a full-width annotated chart with 3 quick stats (**Lowest balance**, **Tightest week**, **Ending balance**). Automatically detects every **Cash-Crunch Week** and solves the exact monthly sinking fund needed to eliminate all shortfalls with one click.
3. **Tuition, Aid & 1,000-Run Monte Carlo Risk Lab (`/app/lab`):** Integrates live with the **GradBuddy Plan API (`plan.gradbuddy.io`)**—pick any US state, real college, major, and family income to pull real costs, estimated grants, Year-1 loans, starting salary, repayment recommendations, and a live **"Open on GradBuddy ↗"** plan link (automatically passing your monthly allowance savings as `student_employment_contribution`). Also computes **capped 4-year debt avoided** and runs **1,000 seeded Monte Carlo shock simulations** in under 50ms to render a **P10 / P25 / P50 / P75 / P90** survival fan chart.

### How we built it
- **Stack:** Next.js 16 (App Router), React, TypeScript (`strict: true`), Tailwind CSS v4, `next-themes` (`Light` / `Dark` / `System`), Lucide icons, Vitest, and Vercel.
- **Pure Deterministic Engine (`src/engine/`):** Every formula—relative-pace status, floor-first priority allocation, 16-week cash-flow recurrence, exact sinking-fund solver, seeded LCG + Box-Muller 1,000-run Monte Carlo simulation, capped 4-year debt calculation, and multi-currency locale parsing—lives in pure TypeScript with **zero React or DOM dependencies** and **23 passing Vitest unit tests**.
- **Live GradBuddy Plan API Proxy (`/api/gradbuddy/colleges` & `/api/gradbuddy/plan`):** Server-side Next.js routes calling `https://plan.gradbuddy.io/v1/colleges` (24h cached) and `POST /v1/plan` (`partner: "pocketterm"`) with offline baseline packages as a resilient fallback.
- **Warm Finance Design System:** Built around warm linen (`#F8F4EC`) and warm charcoal (`#17140F`) tokens, `Fraunces` tabular display numerals, `DM Sans` UI typography, a single-row sticky 64px header, warm traffic-light icons (never color-only), and a custom geometric Pocket SVG mark.
- **Local-First & Portable:** Instant judge demoability via 1-click student personas (*Alex · US Undergrad*, *Raka · Jakarta Student*, *Mei · Exchange Student*), `localStorage` persistence, and validated JSON/CSV backup & restore.

### Challenges we ran into
- **Sinking-Fund Math Bug Caught by Unit Testing:** Our first 16-week sinking-fund formula divided the single deepest deficit by the number of deposits preceding it. Our Vitest suite caught a real edge case where Week 12 still dipped negative even though Week 16's deeper trough was covered. Switching to the exact per-week maximum (`max(ceil(|deficit_w| / depositsUpTo(w)))`) mathematically guaranteed zero crunch weeks.
- **Eliminating Multi-Currency Contradictions (`USD` vs. `IDR`):** Initially, status thresholds compared local daily budgets against US dollar thresholds (`$14/day`), causing a comfortable Jakarta student budget (`Rp 100.000/day`) to warn *"Tightening"* while being ahead of pace. Refactoring `getRunwayStatus` to relative-pace ratios and `evaluatePurchase` to percentage cuts made every currency 100% consistent.
- **Capping 4-Year Debt Avoided & Handling GradBuddy `no-plan` Responses:** We capped debt-avoided math strictly at actual 4-year loans (displaying overflow as extra cash saved) and styled GradBuddy `no-plan` responses in warm terracotta so visual mood never contradicts financial copy.

### Accomplishments that we're proud of
- Live end-to-end **GradBuddy Plan API** integration with real US colleges, starting salaries, repayment plans, and co-branded GradBuddy links—connected directly to the student's daily allowance savings.
- Zero-hallucination, auditable financial math running 1,000 Monte Carlo simulations in `< 50ms` client-side, with **23 passing Vitest tests** and inline **"How is this calculated?"** explainers on every tab.
- A calm, accessible Warm Finance interface with hybrid drag-or-type sliders, 44px touch targets, and full Light/Dark/System support across 4 currencies.

### What we learned
- Designing around a single source of truth (`getRunwayStatus`) prevents contradictory UI states between KPIs, charts, and warnings.
- Writing pure engine unit tests before UI catches subtle financial math bugs early—and turns them into permanent regression guards.

### What's next for PocketTerm
- Registering `"pocketterm"` as an official co-branded GradBuddy partner name and adding multi-offer side-by-side college comparisons.
- Optional bank CSV statement auto-categorization and multi-semester degree graduation planning.

### How AI Was Used
AI assistance was used transparently for brainstorming product scope, analyzing rubric alignment, iterating on the Warm Finance design system, wiring the GradBuddy API proxy routes, and accelerating TypeScript/Vitest implementation. Every architectural decision, formula, and test was reviewed and verified by me, and PocketTerm runs **100% deterministic TypeScript** (plus live GradBuddy Plan API calls) with zero runtime LLM calls.

---

## 2. 2–3 Minute Demo Video Script (Target: ~2:45)

> **CRITICAL ELIGIBILITY RULE:** State **"College+ division"** in the first 5 seconds!

- **0:00 – 0:12 | Intro & Mandatory Division Statement**
  > "Hi judges! I'm competing in the **College+ division**, and this is **PocketTerm**—a deterministic financial runway, allowance optimizer, and live GradBuddy college-cost workbench. As a college student living on a monthly allowance, I kept overspending in Weeks 1–2 and running dry by Week 4, with no clear link to semester tuition or student loans."
- **0:12 – 0:30 | Landing Page & 1-Click Demo**
  > *(Show Landing `/` with the masked warm notebook hero grid; drag the live preview slider to show smooth sage → honey → terracotta state transitions; click the single Theme cycle button; then click `Raka · Jakarta Student (IDR)` or `Alex · US Undergrad (USD)`.)*
  > "No signup wall—anyone can jump straight into realistic USD, IDR, or SGD student profiles in Light, Dark, or System mode."
- **0:30 – 1:15 | Tab 1: Allowance & Safe-to-Spend Optimizer (`/app`)**
  > *(Drag or click-to-type into a hybrid slider—e.g. type `4.800.000` in IDR—to show live delta vs. default and synchronized updates across the Hero card, Month-End Leftover, Runway Health pill, and day-aware Week 1–4 Burn Pace chart. Tap a quick-pick chip in "Can I buy this?" to show percentage-based `Daily room: old → new`. Click the `Day` stepper under Simulate.)*
  > "Every number is driven by one deterministic engine—no LLM wrapper. Sliders are drag-or-type with locale parsing, and 'Can I buy this?' tells you instantly how a purchase shifts your daily room."
- **1:15 – 1:50 | Tab 2: 16-Week Semester Runway (`/app/runway`)**
  > *(Switch to Runway tab. Highlight the 3 quick stats and inline chart callouts `W1 Aid Drop`, `W6 Tuition #1`, `W12 Tuition #2`. Click **"Apply reserve fix"** to watch every crunch week disappear!)*
  > "Monthly budgets miss lumpy tuition installments. PocketTerm models all 16 weeks, annotates every major dip, and solves the exact monthly sinking fund to clear every shortfall."
- **1:50 – 2:35 | Tab 3: Live GradBuddy Plan API & 1,000-Run Monte Carlo Lab (`/app/lab`)**
  > *(Switch to Risk Lab. Pick State `MN` → `University of Minnesota-Twin Cities` → `Economics` → click **Get Plan**. Show the live GradBuddy badge, real tuition/grants/loans, starting salary, recommended repayment plan, and **"Open on GradBuddy ↗"** button! Drag the monthly savings slider to show capped 4-year debt avoided, then toggle Laptop Repair / Clinic Bill shocks to watch the P10–P90 Monte Carlo fan chart reshape live.)*
  > "Risk Lab connects directly to the live GradBuddy Plan API—sending your monthly allowance savings as student contribution—and returns real school costs, repayment plans, and a direct GradBuddy plan link, paired with a 1,000-run Monte Carlo shock simulator running in under 50ms."
- **2:35 – 2:50 | Architecture, Unit Tests & Closing**
  > *(Briefly expand "How is this calculated?" or open Profile → Backup JSON/CSV modal.)*
  > "All math lives in pure TypeScript with 23 passing Vitest tests, local-first JSON/CSV backup, and zero runtime LLM calls. Thanks for watching—this is PocketTerm!"

---

## 3. Pre-Submission Eligibility & Bonus Checklist

### Mandatory Eligibility (Do NOT Miss)
- [ ] Registered on Cosmo Hacks 2026 Devpost with **Division = College+** and **Country** filled out.
- [x] Joined the official Cosmo Hacks Discord (`https://discord.gg/Xu6UKtPYjB`).
- [x] Created a **public GitHub repository** and pushed the full commit history (`https://github.com/adr1anwashere/PocketTerm`).
- [x] Deployed live production build to **Vercel** (`https://pocket-term.vercel.app/`) and added to `README.md`.
- [x] Wired **live GradBuddy Plan API** (`plan.gradbuddy.io/v1/colleges` + `/v1/plan`).
- [ ] Recorded **2–3 minute demo video** explicitly stating **"College+"** at the very start (`0:00–0:05`).
- [ ] Submitted on Devpost **before Jan 19, 2027 @ 5:00 AM GMT+7** (target: submit at least 12 hours early!).

### Workshop Bonus Points Checklist (Up to +21 Points!)
*(Submit attendance / timezone-conflict YouTube recording takeaways via the official Cosmo Hacks form before Jan 18, 2027 @ 4:00 PM CST — `https://www.youtube.com/@cosmohacks2026`)*
- [ ] Workshop 1: Formaloo (Dec 19)
- [ ] Workshop 2: Momen (Dec 19)
- [ ] Workshop 3: Defold (Dec 20)
- [ ] Workshop 4: GradBuddy — *"Packing Your Knapsack for College"* (Dec 20)
- [ ] Workshop 5: IMC FRC 4191 — AI Applications in FRC (Dec 20)
- [ ] Workshop 6: Building with AI — Satyam Sharma (Dec 20)
- [ ] Workshop 7: Thunderstrike FTC 33535 Mechanical Design (Jan 18)
