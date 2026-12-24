import Link from "next/link";
import { Check } from "lucide-react";
import { PocketTermLogo } from "@/components/brand/PocketTermLogo";
import { ThemeCycleButton } from "@/components/layout/ThemeCycleButton";
import { LandingHeroPreview } from "@/components/landing/LandingHeroPreview";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Single-row Landing Navbar matching app's single ThemeCycleButton (no duplicate CTA) */}
      <header
        className="sticky top-0 z-30 border-b px-5 sm:px-6"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="max-w-6xl mx-auto h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <PocketTermLogo />
            <nav
              aria-label="Primary sections"
              className="hidden md:flex items-center gap-1 text-[13px] font-medium"
            >
              <Link
                href="/app"
                aria-label="Allowance Optimizer"
                className="rounded-full px-3 py-1.5 transition-colors hover:opacity-80 whitespace-nowrap"
                style={{ color: "var(--text-muted)" }}
              >
                Optimizer
              </Link>
              <Link
                href="/app/runway"
                aria-label="Semester Runway"
                className="rounded-full px-3 py-1.5 transition-colors hover:opacity-80 whitespace-nowrap"
                style={{ color: "var(--text-muted)" }}
              >
                Runway
              </Link>
              <Link
                href="/app/lab"
                aria-label="Tuition & Risk Lab"
                className="rounded-full px-3 py-1.5 transition-colors hover:opacity-80 whitespace-nowrap"
                style={{ color: "var(--text-muted)" }}
              >
                Risk Lab
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeCycleButton />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 sm:py-12 space-y-10 overflow-x-hidden">
        {/* Split Hero (24px masked warm notebook grid applies ONLY behind this block) */}
        <section className="landing-hero grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium"
              style={{
                background: "var(--good-tint)",
                color: "var(--good)",
              }}
            >
              <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
              Built for college students · Zero signup required
            </span>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.12]">
              Stop running out of allowance in Week 3.
            </h1>

            <p
              className="text-[15px] leading-relaxed max-w-xl"
              style={{ color: "var(--text-muted)" }}
            >
              PocketTerm turns your monthly allowance, lumpy financial aid drops,
              and upcoming tuition spikes into one calm daily number—powered by
              deterministic math, not guesswork.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/app"
                className="rounded-full px-6 py-3 text-[14px] font-semibold transition-opacity hover:opacity-95"
                style={{
                  background: "var(--good)",
                  color: "var(--surface)",
                  boxShadow: "var(--shadow)",
                }}
              >
                Open my workbench →
              </Link>
              <Link
                href="/app/lab"
                className="rounded-full px-5 py-3 text-[14px] font-medium border transition-colors hover:border-[var(--good)]"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                  color: "var(--text)",
                }}
              >
                Explore Tuition &amp; Risk Lab
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <LandingHeroPreview />
          </div>
        </section>

        {/* 1-Click Demo Persona Launchers (Plain Warm Background, Below Hero Grid) */}
        <section className="space-y-2.5">
          <p
            className="text-[13px] font-medium"
            style={{ color: "var(--text-muted)" }}
          >
            Or jump straight in with a realistic student profile:
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/app?persona=us-undergrad"
              className="rounded-full px-4 py-1.5 text-[13px] font-medium border transition-colors hover:border-[var(--good)]"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            >
              Alex · US Undergrad (USD)
            </Link>
            <Link
              href="/app?persona=jakarta-student"
              className="rounded-full px-4 py-1.5 text-[13px] font-medium border transition-colors hover:border-[var(--good)]"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            >
              Raka · Jakarta Student (IDR)
            </Link>
            <Link
              href="/app?persona=exchange-student"
              className="rounded-full px-4 py-1.5 text-[13px] font-medium border transition-colors hover:border-[var(--good)]"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            >
              Mei · Exchange Student (SGD)
            </Link>
          </div>
        </section>

        {/* 3-Pillar Bento Preview Strip (Unified Neutral Tag Style + 14px Copy) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link
            href="/app"
            className="w-card p-6 space-y-2.5 transition-colors hover:border-[var(--good)] block"
          >
            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-[13px] font-medium border"
              style={{
                background: "var(--surface-subtle)",
                borderColor: "var(--border)",
                color: "var(--text-muted)",
              }}
            >
              01 · Daily Driver
            </span>
            <h2 className="font-display text-xl font-semibold">
              Allowance Optimizer
            </h2>
            <p
              className="text-[14px] leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              Dynamic daily safe-to-spend, Week 1–2 overspend rebalancing, and a
              currency-aware &ldquo;Can I buy this?&rdquo; simulator.
            </p>
          </Link>

          <Link
            href="/app/runway"
            className="w-card p-6 space-y-2.5 transition-colors hover:border-[var(--good)] block"
          >
            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-[13px] font-medium border"
              style={{
                background: "var(--surface-subtle)",
                borderColor: "var(--border)",
                color: "var(--text-muted)",
              }}
            >
              02 · 16-Week Timeline
            </span>
            <h2 className="font-display text-xl font-semibold">
              Semester Runway
            </h2>
            <p
              className="text-[14px] leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              Map lumpy aid drops against tuition &amp; book spikes. Spot
              cash-crunch weeks and get an exact monthly reserve fix.
            </p>
          </Link>

          <Link
            href="/app/lab"
            className="w-card p-6 space-y-2.5 transition-colors hover:border-[var(--good)] block"
          >
            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-[13px] font-medium border"
              style={{
                background: "var(--surface-subtle)",
                borderColor: "var(--border)",
                color: "var(--text-muted)",
              }}
            >
              03 · GradBuddy Ready
            </span>
            <h2 className="font-display text-xl font-semibold">
              Tuition &amp; Risk Lab
            </h2>
            <p
              className="text-[14px] leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              Compare grants vs. loans and run 1,000 seeded Monte Carlo shock
              simulations in under 50ms.
            </p>
          </Link>
        </section>

        {/* How PocketTerm Works — 3-Step Strip (Rewards Scrolling, Zero Dead Void) */}
        <section className="w-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div
                className="text-[13px] font-medium"
                style={{ color: "var(--good)" }}
              >
                How it works
              </div>
              <h2 className="font-display text-2xl font-semibold mt-0.5">
                Three calm steps from allowance to graduation
              </h2>
            </div>
            <span className="text-[13px]" style={{ color: "var(--text-muted)" }}>
              100% deterministic TypeScript · Local-first privacy
            </span>
          </div>

          <div
            className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="space-y-2">
              <div className="font-display text-lg font-semibold">
                1. Dial in your real month
              </div>
              <p
                className="text-[14px] leading-relaxed"
                style={{ color: "var(--text-muted)" }}
              >
                Enter your allowance, part-time pay, and fixed bills in USD,
                SGD, EUR, or IDR. PocketTerm computes your true daily room and
                auto-rebalances if Weeks 1–2 run hot.
              </p>
            </div>

            <div className="space-y-2">
              <div className="font-display text-lg font-semibold">
                2. Spot crunch weeks early
              </div>
              <p
                className="text-[14px] leading-relaxed"
                style={{ color: "var(--text-muted)" }}
              >
                Map tuition installments, textbook spikes, and scholarship drops
                across all 16 weeks—then apply the exact monthly sinking fund
                that clears every deficit.
              </p>
            </div>

            <div className="space-y-2">
              <div className="font-display text-lg font-semibold">
                3. Stress-test tuition &amp; shocks
              </div>
              <p
                className="text-[14px] leading-relaxed"
                style={{ color: "var(--text-muted)" }}
              >
                See how small monthly savings cut 4-year loan debt and run 1,000
                Monte Carlo simulations against real emergencies like a broken
                laptop or clinic bill.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer
        className="border-t px-6 py-5 text-[13px]"
        style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
      >
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <span>
            PocketTerm · Deterministic Student Finance Engine (USD · SGD · EUR ·
            IDR)
          </span>
          <span>Cosmo Hacks 2026 · College+ Division</span>
        </div>
      </footer>
    </div>
  );
}
