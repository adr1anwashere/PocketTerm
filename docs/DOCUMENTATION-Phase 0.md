# DOCUMENTATION — Phase 0: Foundation & Scaffolding

> **Project:** PocketTerm — Financial Runway & Allowance Optimization Workbench for College Students  
> **Event:** Cosmo Hacks 2026 (College+ Division · GradBuddy Track)  
> **Phase Status:** Complete  
> **Date:** December 24, 2026  
> **Git Commit:** `5df3529` — `chore(phase-0): scaffold PocketTerm Next.js app, Warm Finance theme, currency engine, and tests`

---

## 1. Objectives Completed
- Established the Next.js (App Router) + TypeScript (`strict: true`) + Tailwind CSS v4 + Vitest project foundation.
- Locked in the **Warm Finance** design system (Light & Warm Dark tokens, `Fraunces` + `DM Sans` typography, masked 24px Landing-hero notebook grid).
- Implemented the **PocketTerm** brand mark, responsive lockup, and dark-mode-aware SVG favicon.
- Built the core TypeScript domain models, multi-currency engine (`USD`, `SGD`, `EUR`, `IDR`), GradBuddy API adapter interface, and initial Vitest suite.
- Passed all Phase 0 exit gates (`typecheck`, `test`, `build`) and initialized clean Git history.

---

## 2. Files Created & Architectural Summary

### Project Configuration
- `package.json` — Scripts (`dev`, `build`, `start`, `typecheck`, `test`, `test:watch`) and dependencies (`next`, `react`, `react-dom`, `next-themes`, `recharts`, `lucide-react`, `typescript`, `tailwindcss`, `@tailwindcss/postcss`, `vitest`).
- `tsconfig.json` — Strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) with `@/*` path alias to `src/*`.
- `next.config.ts` — Next.js configuration with `reactStrictMode: true`.
- `postcss.config.mjs` — Tailwind CSS v4 PostCSS plugin setup.
- `vitest.config.ts` — Vitest Node test runner configured with `@` alias matching `tsconfig.json`.
- `.gitignore` — Excludes `node_modules`, `.next`, coverage, and local env files.

### Warm Finance Design System, Brand & App Router Shell
- `src/app/globals.css` — Warm Finance Light (`#F8F4EC` / `#FFFDF8` / `#1F5C3A`) and Warm Dark (`#17140F` / `#201C15` / `#5BB383`) CSS custom properties, scoped `--logo-fill` / `--logo-detail`, soft ambient washes, `.landing-hero` masked 24px warm taupe grid (6% Light / 7% Dark), subtle stitch hover micro-interaction, and `prefers-reduced-motion` guards.
- `src/app/layout.tsx` — Loads `Fraunces` (500–700) and `DM Sans` (400–700) via `next/font/google`, sets metadata (`"Your semester, budgeted."`), `themeColor: "#1F5C3A"`, and wraps the app in `ThemeProvider` with `suppressHydrationWarning`.
- `src/app/icon.svg` — Simplified 32×32 inline SVG favicon following browser `prefers-color-scheme`.
- `src/components/providers/ThemeProvider.tsx` — Zero-flash `next-themes` provider (`attribute="class"`, `defaultTheme="system"`, `enableSystem`).
- `src/components/layout/ThemeToggle.tsx` — Hydration-safe 3-way segmented `Light` / `Dark` / `System` toggle using Lucide `Sun`, `Moon`, and `Monitor` icons.
- `src/components/brand/PocketTermLogo.tsx` — Reusable `PocketTermMark` (`52×44` viewBox) and `PocketTermLogo` lockup (`28px` mark + `20px` Fraunces `600` wordmark, `10px` gap, warm-green `focus-visible` outline, `aria-label="PocketTerm home"`).
- `src/app/page.tsx`, `src/app/app/page.tsx`, `src/app/app/runway/page.tsx`, `src/app/app/lab/page.tsx` — Scaffolded App Router routes matching the blueprint route map.

### Pure TypeScript Financial Foundation & Adapter Boundary
- `src/engine/types.ts` — Typed domain contracts (`CurrencyCode`, `RunwayStatus`, `BuyVerdict`, `MonthlyProfile`, `OptimizerResult`, `SemesterEvent`, `RunwayResult`, `AidPackage`, `ShockEvent`, `MonteCarloConfig`, `MonteCarloResult`, `StudentPersona`). Zero React or DOM dependencies.
- `src/engine/currency.ts` — Centralized multi-currency utilities (`CURRENCY_CONFIG`, `BUY_DEFAULTS`, `formatCurrency`, `formatCompactCurrency`, `formatLocalNumber`, `parseLocalAmount`, `convertFromUsd`, `convertToUsd`) supporting `USD`, `SGD`, `EUR`, and `IDR` (0 decimals for IDR, compact chart ticks like `Rp 4,1jt` / `$1.2K`, robust parsing of `45000` / `45.000` / `45,000`).
- `src/engine/__tests__/currency.test.ts` — 5 unit tests covering multi-currency formatting, compact axis ticks, IDR/EUR/USD parsing, edge cases (empty/negative), and USD conversion.
- `src/adapters/gradbuddy.ts` — `EducationCostProvider` interface + `BaselineEducationCostProvider` ready for live GradBuddy API wiring.
- `src/store/.gitkeep` — Reserved for Phase 2 client state and `localStorage` persistence.

---

## 3. Verification Results (Exit Gate)
| Check | Command | Result |
| :--- | :--- | :--- |
| TypeScript Strict Check | `npm run typecheck` | **PASS** (0 errors) |
| Unit Tests | `npm test` | **PASS** (1 file, 5/5 tests passed in 60ms) |
| Production Build | `npm run build` | **PASS** (Next.js 16.5.3 Turbopack compiled in 4.3s; 7/7 static routes prerendered) |
| Git Hygiene | `git log -1 --oneline` | **PASS** (`5df3529` clean working tree) |

---

## 4. Next Phase
- **Phase 1 — Deterministic Financial Engine & Unit Tests:** Implement `src/engine/optimizer.ts`, `src/engine/runway.ts`, `src/engine/montecarlo.ts`, `src/engine/presets.ts`, and comprehensive Vitest coverage (including `< 50ms` Monte Carlo benchmark).
