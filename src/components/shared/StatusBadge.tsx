import { AlertCircle, AlertTriangle, Check } from "lucide-react";
import type { RunwayStatus } from "@/engine";

export interface StatusVisuals {
  tint: string;
  borderAccent: string;
  textColor: string;
  lineColor: string;
  pillLabel: string;
  heroCopy: string;
  healthCopy: string;
}

export const RUNWAY_STATUS_VISUALS: Record<RunwayStatus, StatusVisuals> = {
  on_track: {
    tint: "var(--good-tint)",
    borderAccent: "var(--good)",
    textColor: "var(--good)",
    lineColor: "var(--good)",
    pillLabel: "On track",
    heroCopy: "You're good to spend this today.",
    healthCopy: "You have a steady cushion all the way through Week 4.",
  },
  tight: {
    tint: "var(--caution-tint)",
    borderAccent: "var(--caution)",
    textColor: "var(--caution-text)",
    lineColor: "var(--caution)",
    pillLabel: "Tightening",
    heroCopy: "Runway's getting short. Trim spending in Weeks 3–4.",
    healthCopy: "Runway's getting short. Trim spending in Weeks 3–4.",
  },
  at_risk: {
    tint: "var(--risk-tint)",
    borderAccent: "var(--risk)",
    textColor: "var(--risk-text)",
    lineColor: "var(--risk)",
    pillLabel: "Cash may run out",
    heroCopy: "Cash may run out before day 30. Pause non-essentials today.",
    healthCopy:
      "Cash may run out before day 30. Pause non-essentials and review spikes.",
  },
};

export function StatusIcon({
  status,
  className = "h-4 w-4 shrink-0",
}: {
  status: RunwayStatus;
  className?: string;
}) {
  if (status === "on_track") {
    return <Check className={className} strokeWidth={2.5} aria-hidden="true" />;
  }
  if (status === "tight") {
    return (
      <AlertTriangle className={className} strokeWidth={2.2} aria-hidden="true" />
    );
  }
  return (
    <AlertCircle className={className} strokeWidth={2.2} aria-hidden="true" />
  );
}

export function StatusPill({ status }: { status: RunwayStatus }) {
  const meta = RUNWAY_STATUS_VISUALS[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold shrink-0 w-status-transition"
      style={{
        background: meta.tint,
        color: meta.textColor,
      }}
    >
      <StatusIcon status={status} className="h-3.5 w-3.5 shrink-0" />
      <span>{meta.pillLabel}</span>
    </span>
  );
}
