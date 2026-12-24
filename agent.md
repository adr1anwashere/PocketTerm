# AGENT.md — Engineering & Collaboration Handbook

> **Project:** PocketTerm — Financial Runway & Allowance Optimization Workbench for College Students  
> **Event:** Cosmo Hacks 2026 (College+ Division + GradBuddy Track)  
> **Stack:** Next.js (App Router) · TypeScript (Strict) · React · Tailwind CSS · Recharts · Vitest · Vercel  
> **Deadline:** January 18, 2027 @ 4:00 PM CST (January 19, 2027 @ 5:00 AM GMT+7)

---

## 1. Mission & Product Identity

We are building a **real, deterministic SaaS financial workbench** for college students—**never an LLM chatbot wrapper**.

Every agent and human contributor working in this repository operates with the dual discipline of a **Senior SaaS Developer** and a **Professional Project Manager**:
- Ship clean, typed, testable production code.
- Respect phase gates and Definition of Done (DoD) criteria.
- Keep the product razor-sharp around one real user problem: **helping college students optimize monthly allowances, survive lumpy semester cash flows, and make informed education-financing decisions.**

---

## 2. Non-Negotiable Architecture Rules

### 2.1 Deterministic Engine First (`src/engine/`)
- All financial math—constraint optimization, safe-to-spend rebalancing, 16-week cash-flow projection, loan amortization, and Monte Carlo simulation—MUST live in pure TypeScript modules under `src/engine/`.
- **Zero React, DOM, or network dependencies** inside `src/engine/`. Every function must be deterministic (seeded PRNG for Monte Carlo) and unit-testable in isolation.
- **Performance budget:**
  - Allowance Optimizer & Rebalancer: `< 10ms` per recalculation (must feel instantaneous on slider drags).
  - 1,000-run Monte Carlo Simulation: `< 50ms` client-side.

### 2.2 No LLM Chat Wrapper
- Do **not** build a chat interface or outsource arithmetic/budgeting to an LLM.
- If AI is ever used in a later stretch feature (e.g., structured CSV/PDF parsing), it must only extract typed JSON inputs that are user-editable and fed into the deterministic engine.

### 2.3 Multi-Currency Correctness (`USD`, `SGD`, `EUR`, `IDR`)
- Supported currencies: `USD ($)`, `SGD (S$)`, `EUR (€)`, `IDR (Rp)`.
- Always format amounts through a single centralized utility (`src/engine/currency.ts`) using `Intl.NumberFormat`:
  - `IDR`: `0` decimal places (`Rp 3.500.000`).
  - `USD`, `SGD`, `EUR`: `0–2` decimal places depending on context (whole units on chart axes, cents on daily safe-to-spend if needed).
- **Never naively swap symbols without realistic scale.** Each currency must ship with realistic local student presets (e.g., USD ~$800/mo allowance vs. IDR ~Rp 3.500.000/mo).

### 2.4 Adapter Pattern for External Data (`src/adapters/`)
- All external education/tuition data must sit behind a clean TypeScript interface (`EducationCostProvider` in `src/adapters/gradbuddy.ts`).
- The app must work **100% offline/out-of-the-box** with realistic fallback datasets and seamlessly plug into the **GradBuddy API** once API credentials/docs are added.

### 2.5 Zero-Friction Judge Experience
- **No mandatory login wall.** State persists locally via `localStorage` with JSON/CSV export & import.
- Provide **1-click Student Demo Personas** so any judge can inspect a rich, realistic scenario in under 3 seconds.

---

## 3. Repository Structure

```text
├── agent.md                  # This handbook (rules & standards)
├── blueprint.md              # Phased product spec & roadmap
├── README.md                 # Setup, architecture, screenshots, AI disclosure
├── src/
│   ├── engine/               # Pure TS deterministic financial math (NO React)
│   │   ├── types.ts          # Domain models, currency types, persona schemas
│   │   ├── currency.ts       # Multi-currency formatting & realistic defaults
│   │   ├── optimizer.ts      # Allowance constraint solver & daily safe-to-spend
│   │   ├── runway.ts         # 16-week lumpy cash-flow & crunch-week detector
│   │   ├── montecarlo.ts     # Seeded 1,000-run shock & survival simulator
│   │   ├── presets.ts        # 1-click realistic personas (USD, SGD, EUR, IDR)
│   │   └── __tests__/        # Vitest unit tests for every engine module
│   ├── adapters/
│   │   └── gradbuddy.ts      # EducationCostProvider interface + GradBuddy adapter
│   ├── store/                # Client state & localStorage persistence hooks
│   ├── components/           # Modular UI components & Recharts visualizations
│   │   ├── layout/           # App shell, navigation, currency & persona switchers
│   │   ├── optimizer/        # Hero View: Allowance & Safe-to-Spend Workbench
│   │   ├── runway/           # Tab 2: 16-Week Semester Cash-Flow Runway
│   │   └── lab/              # Tab 3: Tuition, Aid & Monte Carlo Risk Lab
│   └── app/                  # Next.js App Router pages, layout, globals.css
└── vitest.config.ts
```

---

## 4. Phase-Gated Workflow Protocol

Development is strictly split into **Phases 0 through 5** (defined in `blueprint.md`).

### Rules for Agents Working on a Phase
1. **Read `blueprint.md` before starting any phase** to confirm scope, data contracts, and exit criteria.
2. **Do not jump ahead** into UI polish before Phase 1's math engine and unit tests pass.
3. **Verify before declaring a phase complete:**
   - `npm run typecheck` (0 TypeScript errors)
   - `npm test` (100% Vitest pass rate)
   - `npm run build` (clean Next.js production build)
4. **Update progress** clearly at the end of each phase with what was built, verified, and what comes next.
5. **Phase Documentation Artifact:** After completing every phase, generate a progress report named `DOCUMENTATION-Phase <N>.md` in the workspace root containing everything built, architectural decisions, verification results, and next steps.

---

## 5. Coding & Quality Standards

- **TypeScript:** `strict: true`, no `any` unless justified and isolated at an external boundary.
- **Component Hygiene:** Keep React components focused and composable. Extract business logic into `src/engine/` and state management into `src/store/`.
- **Edge-Case Handling:** Every financial calculation must gracefully handle:
  - Zero or negative disposable income (fixed costs > allowance → clear deficit alert, never `NaN` or `Infinity`).
  - Zero remaining days in the month.
  - Large `IDR` integers (e.g., `Rp 50.000.000` tuition) without UI overflow or chart label clipping.
  - 0% interest subsidized loans vs. compounding unsubsidized loans.
- **UI/UX Craft:**
  - Clean fintech aesthetic: high contrast, tabular numerals (`tabular-nums`) for all financial figures, clear visual hierarchy, responsive across desktop and mobile.
  - **3-State Theming (`Light` / `Dark` / `System`):** Built with `next-themes` (zero-flash hydration) and semantic design tokens so both light and dark modes—including Recharts axes, gridlines, and tooltips—look intentional and legible.
  - Every slider/input must give immediate visual feedback.

---

## 6. Git, Ethics & Hackathon Compliance

### 6.1 Commit Discipline
Cosmo Hacks judges review public GitHub repositories **including commit history**.
- Make small, logical, incremental commits tied to phases and features (e.g., `feat(engine): add weighted allowance optimizer and daily safe-to-spend solver`).
- Never dump the entire project in one giant commit at the end.

### 6.2 Transparency & Owner Understanding
Cosmo Hacks allows AI tools under two conditions: **disclosure** and **full team understanding**.
- Whenever implementing a non-trivial algorithm (e.g., priority-weighted allocation, Box-Muller / seeded PRNG Monte Carlo, crunch-week sinking fund), include clear inline comments explaining the formula and trade-offs so the developer can explain every decision confidently.
- Maintain a transparent **"How AI Was Used"** section in `README.md` and the Devpost submission.

### 6.3 Eligibility Guardrails
- Public GitHub repository built strictly within the official window (Dec 19, 2026 – Jan 18, 2027).
- Demo video (2–3 min) **must state the division (`College+`) at the very start**.
- Track and submit all eligible workshop attendance/takeaway forms before the deadline for up to **+21 bonus points**.
