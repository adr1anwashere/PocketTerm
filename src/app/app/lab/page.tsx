import { WorkbenchShell } from "@/components/layout/WorkbenchShell";

export default function LabPage() {
  return (
    <WorkbenchShell>
      <div className="w-card p-6 space-y-2">
        <h1 className="font-display text-2xl font-semibold">
          Tuition, Aid &amp; Monte Carlo Risk Lab
        </h1>
        <p className="text-[14px]" style={{ color: "var(--text-muted)" }}>
          Coming in Phase 3 — wired to the GradBuddy adapter and 1,000-run Monte Carlo engine.
        </p>
      </div>
    </WorkbenchShell>
  );
}
