import Link from "next/link";
import { PocketTermLogo } from "@/components/brand/PocketTermLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header
        className="border-b px-6 py-4"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="max-w-6xl mx-auto flex flex-wrap lg:flex-nowrap items-center justify-between gap-4">
          <PocketTermLogo />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/app"
              className="rounded-full px-5 py-2 text-[14px] font-semibold transition-opacity hover:opacity-95 whitespace-nowrap"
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

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 space-y-10">
        <section className="landing-hero grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span
              className="inline-flex items-center rounded-full px-3.5 py-1.5 text-[13px] font-medium"
              style={{
                background: "var(--good-tint)",
                color: "var(--good)",
              }}
            >
              Phase 0 Foundation Ready · Warm Finance Design System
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
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/app"
                className="rounded-full px-6 py-3 text-[14px] font-semibold"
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
                className="rounded-full px-5 py-3 text-[14px] font-medium border"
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
            <div className="w-hero-card p-6 space-y-3">
              <div
                className="text-[13px] font-medium"
                style={{ color: "var(--text-muted)" }}
              >
                Scaffold verified · Ready for Phase 1 Engine
              </div>
              <div className="font-display text-4xl font-semibold">
                PocketTerm
              </div>
              <p className="text-[14px]" style={{ color: "var(--good)" }}>
                Next.js App Router, TypeScript strict mode, Warm Finance tokens,
                multi-currency engine, and Vitest configured.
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
