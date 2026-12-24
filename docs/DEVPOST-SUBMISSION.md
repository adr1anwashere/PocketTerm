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
As a college student living on a monthly allowance, I kept running into the exact same cycle: overspending in Weeks 1–2, getting blindsided by a textbook or lab fee spike, and scrambling to survive Week 4—while having no idea how my day-to-day spending connected to semester tuition installments or student loans. Generic budgeting apps assume a steady biweekly salary and break down completely on an academic calendar. I built **PocketTerm** to solve that exact problem with real deterministic math instead of another AI chatbot wrapper.

### What it does
PocketTerm is a fast, zero-signup, multi-currency financial workbench built around three connected views:
1. **Allowance & Safe-to-Spend Optimizer (`/app`):** Computes your real daily and weekly safe-to-spend, dynamically rebalances Weeks 3–4 if you overspend early, allocates remaining cash using a floor-first priority constraint solver, and lets you test purchases instantly with a currency-aware **"Can I buy this?"** simulator (`USD`, `SGD`, `EUR`, `IDR`).
2. **16-Week Semester Cash-Flow Runway (`/app/runway`):** Models lumpy student inflows (monthly allowance, financial aid/scholarship drops, part-time shifts) against tuition installments and exam spikes—automatically detecting every **Cash-Crunch Week** and solving the exact monthly sinking fund needed to eliminate all shortfalls with one click.
3. **Tuition, Aid & 1,000-Run Monte Carlo Risk Lab (`/app/lab`):** Breaks down Grants vs. Subsidized vs. Unsubsidized Loans vs. Out-of-Pocket Gap behind a GradBuddy API-ready adapter, calculates 4-year compounded debt avoided from monthly allowance savings, and runs **1,000 seeded Monte Carlo shock simulations** in under 50ms to render a **P10 / P25 / P50 / P75 / P90** survival fan chart.

### How we built it
- **Stack:** Next.js 16 (App Router), React, TypeScript (`strict: true`), Tailwind CSS v4, `next-themes` (`Light` / `Dark` / `System`), Lucide icons, Vitest, and Vercel.
- **Pure Deterministic Engine (`src/engine/`):** Every formula—priority-weighted allocation, 16-week cash-flow recurrence, exact sinking-fund solver, seeded LCG + Box-Muller 1,000-run Monte Carlo simulation, and multi-currency locale parsing—lives in pure TypeScript with **zero React or DOM dependencies** and **22 passing Vitest unit tests**.
- **Warm Finance Design System:** Built around warm linen (`#F8F4EC`) and warm charcoal (`#17140F`) tokens, `Fraunces` tabular display numerals, `DM Sans` UI typography, warm traffic-light icons (never color-only), and a custom geometric Pocket SVG mark.
- **Local-First & Portable:** Instant judge demoability via 1-click student personas (*US Undergrad*, *Jakarta Student*, *Exchange Student*), `localStorage` persistence, and validated JSON/CSV export & import.

### Challenges we ran into
- **Sinking-Fund Math Bug Caught by Unit Testing:** Our first 16-week sinking-fund formula divided the single deepest deficit by the number of deposits preceding it. Our Vitest suite caught a real edge case where Week 12 still dipped negative even though Week 16's deeper trough was covered! Fixing it to take the exact per-week maximum (`max(ceil(|deficit_w| / depositsUpTo(w)))`) mathematically guaranteed zero crunch weeks.
- **Multi-Currency UX Across `USD` and `IDR`:** A default purchase of `45` makes sense in USD ($45) but equals ~0.3 cents in Indonesian Rupiah (`Rp 45`). We built currency-aware defaults, quick-pick chips, compact chart ticks (`Rp 4,1jt`), and a locale-tolerant parser accepting `45000`, `45.000`, and `45,000`.

### Accomplishments that we're proud of
- Zero-hallucination, auditable financial math running 1,000 Monte Carlo simulations in `< 50ms` client-side, complete with inline **"How is this calculated?"** explainers on every tab.
- A cohesive, trustworthy fintech UI that works seamlessly in Light, Dark, and System mode across 4 currencies with zero signup friction.

### What we learned
- Designing around a single source of truth (`getRunwayStatus`) prevents contradictory UI states (like showing a green hero card alongside a warning message).
- Writing pure engine unit tests before building UI catches subtle financial math bugs early.

### What's next for PocketTerm
- Plugging live school cost-of-attendance data directly into `src/adapters/gradbuddy.ts` via the GradBuddy API.
- Adding optional bank CSV statement auto-categorization and multi-semester degree graduation planning.

### How AI Was Used
AI assistance was used transparently for brainstorming product scope, analyzing rubric alignment, iterating on the Warm Finance design system, and accelerating TypeScript/Vitest implementation. Every architectural decision, formula, and test was reviewed and verified by me, and PocketTerm runs **100% deterministic TypeScript** with zero runtime LLM calls.

---

## 2. 2–3 Minute Demo Video Script (Target: ~2:45)

> **CRITICAL ELIGIBILITY RULE:** State **"College+ division"** in the first 5 seconds!

- **0:00 – 0:12 | Intro & Mandatory Division Statement**
  > "Hi judges! I'm competing in the **College+ division**, and this is **PocketTerm**—a deterministic financial runway and allowance optimizer for college students. As a college student living on a monthly allowance, I kept overspending in Weeks 1–2 and running dry by Week 4, while having no clear view of semester tuition spikes."
- **0:12 – 0:30 | Landing Page & 1-Click Demo**
  > *(Show Landing `/` in Light mode, drag the live preview slider to watch the hero card smoothly transition from sage → honey → terracotta, toggle Dark mode briefly, then click `Raka · Jakarta Student (IDR)` or `Alex · US Undergrad (USD)`.)*
  > "No login wall—judges can jump straight in with realistic USD, IDR, or SGD student personas, with full Light, Dark, and System themes."
- **0:30 – 1:15 | Tab 1: Allowance & Safe-to-Spend Optimizer (`/app`)**
  > *(Drag the Weeks 1–2 Spent slider and watch Safe-to-Spend Today, Month-End Leftover, Runway Health pill, and Week 1–4 Burn Pace chart update together in <10ms. Switch currency to `IDR`, click a quick-pick chip in "Can I buy this?" to show `Daily room: old → new`. Expand category priorities.)*
  > "Every number is driven by a single deterministic engine—no LLM wrapper. If I test a purchase right now, PocketTerm tells me immediately whether it fits or hurts my daily room for the rest of the month."
- **1:15 – 1:55 | Tab 2: 16-Week Semester Runway (`/app/runway`)**
  > *(Switch to Semester Runway tab. Point out the terracotta crunch-week banner and negative markers on W6/W12. Click **"Apply reserve fix"** and watch the crunch weeks vanish immediately!)*
  > "Standard monthly budgets miss lumpy tuition installments. PocketTerm models all 16 weeks, spots exact crunch weeks ahead of time, and solves the exact monthly sinking fund needed to eliminate every shortfall."
- **1:55 – 2:30 | Tab 3: Tuition, Aid & 1,000-Run Monte Carlo Lab (`/app/lab`)**
  > *(Switch to Tuition & Risk Lab. Click a school preset from the GradBuddy-ready adapter, drag the monthly savings slider to show 4-year debt & compounded interest avoided, then toggle the Laptop Repair / Clinic Bill shocks to watch the P10–P90 fan chart and survival probability reshape live.)*
  > "To connect daily allowance habits to paying for college, our Lab compares grants vs. loans behind a GradBuddy API-ready adapter, and runs 1,000 seeded Monte Carlo shock simulations in under 50 milliseconds right in the browser."
- **2:30 – 2:50 | Architecture, Unit Tests & Closing**
  > *(Briefly expand "How is this calculated?", open Backup JSON/CSV modal, or flash `npm test` passing 22/22 tests.)*
  > "All math lives in pure TypeScript with 22 passing Vitest unit tests, zero runtime LLM calls, and local-first JSON/CSV backup. Thanks for watching—this is PocketTerm!"

---

## 3. Pre-Submission Eligibility & Bonus Checklist

### Mandatory Eligibility (Do NOT Miss)
- [ ] Registered on Cosmo Hacks 2026 Devpost with **Division = College+** and **Country** filled out.
- [ ] Joined the official Cosmo Hacks Discord (`https://discord.gg/Xu6UKtPYjB`).
- [x] Created a **public GitHub repository** and pushed the full commit history (`https://github.com/adr1anwashere/PocketTerm`).
- [x] Deployed live production build to **Vercel** (`https://pocket-term.vercel.app/`) and added to `README.md`.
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
