import { Suspense } from "react";
import { WorkbenchShell } from "@/components/layout/WorkbenchShell";
import { OptimizerWorkbench } from "@/components/optimizer/OptimizerWorkbench";

export default function OptimizerPage() {
  return (
    <WorkbenchShell>
      <Suspense
        fallback={
          <div className="w-card p-6 text-[14px]" style={{ color: "var(--text-muted)" }}>
            Loading Allowance Optimizer…
          </div>
        }
      >
        <OptimizerWorkbench />
      </Suspense>
    </WorkbenchShell>
  );
}
