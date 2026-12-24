"use client";

import * as React from "react";
import {
  formatCurrency,
  optimizeMonthlyAllowance,
  STUDENT_PERSONAS,
} from "@/engine";
import {
  RUNWAY_STATUS_VISUALS,
  StatusIcon,
} from "@/components/shared/StatusBadge";
import { WarmSlider } from "@/components/shared/WarmSlider";

export function LandingHeroPreview() {
  const baseProfile = STUDENT_PERSONAS["us-undergrad"].monthlyProfile;
  const [spentSoFar, setSpentSoFar] = React.useState(baseProfile.spentSoFar);

  const result = React.useMemo(
    () =>
      optimizeMonthlyAllowance({
        ...baseProfile,
        spentSoFar,
      }),
    [baseProfile, spentSoFar]
  );

  const meta = RUNWAY_STATUS_VISUALS[result.status];

  return (
    <div
      className="w-hero-card p-6 space-y-5"
      style={{
        background: meta.tint,
        borderColor:
          result.status === "on_track" ? "var(--border)" : meta.borderAccent,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className="text-[13px] font-medium"
          style={{ color: "var(--text-muted)" }}
        >
          Live preview · You can spend today
        </span>
        <span
          className="rounded-full px-3 py-1 text-[13px] font-medium border"
          style={{
            background: "var(--surface)",
            color: "var(--text-muted)",
            borderColor: "var(--border)",
          }}
        >
          {result.remainingDays} days left
        </span>
      </div>

      <div>
        <div className="font-display text-5xl font-semibold">
          {formatCurrency(Math.max(0, result.safeToSpendToday), "USD")}
        </div>
        <div
          className="flex items-start gap-2 text-[14px] font-medium mt-2.5 w-status-transition"
          style={{ color: meta.textColor }}
        >
          <StatusIcon status={result.status} className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{meta.heroCopy}</span>
        </div>
      </div>

      <div
        className="p-4 border"
        style={{
          background: "var(--surface)",
          borderColor: "var(--border)",
          borderRadius: "16px",
        }}
      >
        <WarmSlider
          id="landing-preview-spent"
          label="Try dragging Weeks 1–2 spend"
          value={spentSoFar}
          min={0}
          max={550}
          step={10}
          tone="spending"
          editable={false}
          valueLabel={formatCurrency(spentSoFar, "USD", { forceWhole: true })}
          minLabel="$0"
          maxLabel="$550"
          onChange={setSpentSoFar}
        />
      </div>
    </div>
  );
}
