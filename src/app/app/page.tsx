import Link from "next/link";
import { PocketTermLogo } from "@/components/brand/PocketTermLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export default function OptimizerPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header
        className="border-b px-6 py-4"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <PocketTermLogo />
          <ThemeToggle />
        </div>
      </header>
      <main className="max-w-6xl w-full mx-auto px-6 py-10">
        <div className="w-card p-6 space-y-2">
          <h1 className="font-display text-2xl font-semibold">
            Allowance &amp; Safe-to-Spend Optimizer
          </h1>
          <p className="text-[14px]" style={{ color: "var(--text-muted)" }}>
            Phase 2 workbench route scaffolded.{" "}
            <Link href="/" className="underline" style={{ color: "var(--good)" }}>
              Back to Landing
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
