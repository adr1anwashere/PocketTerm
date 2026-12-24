import { WorkbenchShell } from "@/components/layout/WorkbenchShell";

export default function RunwayPage() {
  return (
    <WorkbenchShell>
      <div className="w-card p-6 space-y-2">
        <h1 className="font-display text-2xl font-semibold">
          16-Week Semester Cash-Flow Runway
        </h1>
        <p className="text-[14px]" style={{ color: "var(--text-muted)" }}>
          Coming in Phase 3 — wired to the deterministic 16-week runway engine.
        </p>
      </div>
    </WorkbenchShell>
  );
}
