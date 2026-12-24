import Link from "next/link";
import { Check } from "lucide-react";
import { PocketTermLogo } from "@/components/brand/PocketTermLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { LandingHeroPreview } from "@/components/landing/LandingHeroPreview";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Single-row Landing Navbar (no persona dropdown or currency pill on Landing) */}
      <header
        className="border-b px-5 sm:px-6 py-4"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="max-w-6xl mx-auto flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex items-center gap-4 min-w-0">
            <PocketTermLogo />
            <nav className="hidden md:flex items-center gap-1 text-[13px] font-medium">
              <Link
                href="/app"
                className="rounded-full px-3 py-1.5 transition-colors hover:opacity-80 whitespace-nowrap"
                style={{ color: "var(--text-muted)" }}
              >
                Allowance Optimizer
              </Link>
              <Link
                href="/app/runway"
                className="rounded-full px-3 py-1.5 transition-colors hover:opacity-80 whitespace-nowrap"
                style={{ color: "var(--text-muted)" }}
              >
                Semester Runway
              </Link>
              <Link
                href="/app/lab"
                className="rounded-full px-3 py-1.5 transition-colors hover:opacity-80 whitespace-nowrap"
                style={{ color: "var(--text-muted)" }}
              >
                Tuition &amp; Risk Lab
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <Link
              href="/app"
              className="rounded-full px-4 py-2 text-[13px] font-semibold transition-opacity hover:opacity-95 whitespace-nowrap"
              style={{
                background: "var(--good)",
                color: "var(--surface)",
              }}
            >
              Launch Workbench →
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 sm:py-12 space-y-9 overflow-x-hidden">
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
                className="rounded-full px-5 py-3 text-[14px] font-medium border transition-colors hover:opacity-90"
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

        {/* 3-Pillar Bento Preview Strip */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link
            href="/app"
            className="w-card p-6 space-y-2.5 transition-opacity hover:opacity-95 block"
          >
            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-[13px] font-semibold"
              style={{
                background: "var(--good-tint)",
                color: "var(--good)",
              }}
            >
              01 · Daily Driver
            </span>
            <h2 className="font-display text-xl font-semibold">
              Allowance Optimizer
            </h2>
            <p
              className="text-[13px] leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              Dynamic daily safe-to-spend, Week 1–2 overspend rebalancing, and a
              currency-aware &ldquo;Can I buy this?&rdquo; simulator.
            </p>
          </Link>

          <Link
            href="/app/runway"
            className="w-card p-6 space-y-2.5 transition-opacity hover:opacity-95 block"
          >
            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-[13px] font-semibold"
              style={{
                background: "var(--caution-tint)",
                color: "var(--caution-text)",
              }}
            >
              02 · 16-Week Timeline
            </span>
            <h2 className="font-display text-xl font-semibold">
              Semester Runway
            </h2>
            <p
              className="text-[13px] leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              Map lumpy aid drops against tuition &amp; book spikes. Spot
              cash-crunch weeks and get an exact monthly reserve fix.
            </p>
          </Link>

          <Link
            href="/app/lab"
            className="w-card p-6 space-y-2.5 transition-opacity hover:opacity-95 block"
          >
            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-[13px] font-semibold"
              style={{
                background: "var(--surface-subtle)",
                color: "var(--text)",
              }}
            >
              03 · GradBuddy Ready
            </span>
            <h2 className="font-display text-xl font-semibold">
              Tuition &amp; Risk Lab
            </h2>
            <p
              className="text-[13px] leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              Compare grants vs. loans and run 1,000 seeded Monte Carlo shock
              simulations in under 50ms.
            </p>
          </Link>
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
