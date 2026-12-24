"use client";

import type { OptimizerResult } from "@/engine";
import { RUNWAY_STATUS_VISUALS } from "@/components/shared/StatusBadge";

export function BurnPaceChart({ result }: { result: OptimizerResult }) {
  const { labels, actual, ideal } = result.weeklyBurnPace;
  const meta = RUNWAY_STATUS_VISUALS[result.status];

  const rawMin = Math.min(0, ...actual);
  const rawMax = Math.max(100, ...actual, ...ideal);
  const pad = Math.max(40, (rawMax - rawMin) * 0.12);
  const minV = rawMin - pad;
  const maxV = rawMax + pad;

  const xFor = (i: number) => 44 + i * 124;
  const yFor = (v: number) => 160 - ((v - minV) / (maxV - minV)) * 130;

  const pathActual = actual
    .map((v, i) => `${i === 0 ? "M" : "L"} ${xFor(i)} ${yFor(v).toFixed(1)}`)
    .join(" ");
  const pathIdeal = ideal
    .map((v, i) => `${i === 0 ? "M" : "L"} ${xFor(i)} ${yFor(v).toFixed(1)}`)
    .join(" ");
  const zeroY = yFor(0);

  const areaActual = `${pathActual} L ${xFor(4)} ${zeroY.toFixed(1)} L ${xFor(0)} ${zeroY.toFixed(1)} Z`;
  const reversedIdeal = [...ideal]
    .reverse()
    .map((v, idx) => `L ${xFor(4 - idx)} ${yFor(v).toFixed(1)}`)
    .join(" ");
  const gapPolygon = `${pathActual} ${reversedIdeal} Z`;

  const diffDays = result.paceDiffDays;
  const paceLabel =
    diffDays > 0
      ? `${diffDays} ${diffDays === 1 ? "day" : "days"} ahead of pace`
      : diffDays < 0
        ? `${Math.abs(diffDays)} ${Math.abs(diffDays) === 1 ? "day" : "days"} behind pace`
        : "Right on pace";
  const pillW = Math.max(138, paceLabel.length * 7.6 + 24);

  return (
    <div className="w-card p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold">
            Week 1–4 Burn Pace
          </h2>
          <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
            Your real balance compared to a steady pace
          </p>
        </div>
        <div
          className="flex items-center gap-4 text-[13px]"
          style={{ color: "var(--text-muted)" }}
        >
          <span className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ background: meta.lineColor }}
            />
            Actual
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="w-3.5 h-0.5 inline-block"
              style={{ background: "var(--text-muted)" }}
            />
            Ideal pace
          </span>
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox="0 0 560 198"
          className="w-full h-52 overflow-visible"
          role="img"
          aria-label={`Week 1 to 4 Burn Pace chart: ${paceLabel}`}
        >
          <defs>
            <linearGradient id="burnPaceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={meta.lineColor} stopOpacity="0.22" />
              <stop offset="100%" stopColor={meta.lineColor} stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75, 1].map((f) => {
            const y = (160 - f * 130).toFixed(1);
            return (
              <line
                key={f}
                x1="44"
                y1={y}
                x2="540"
                y2={y}
                stroke="var(--border)"
                strokeWidth="1"
              />
            );
          })}

          <line
            x1="44"
            y1={zeroY.toFixed(1)}
            x2="540"
            y2={zeroY.toFixed(1)}
            stroke="var(--risk)"
            strokeOpacity="0.4"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
          <text
            x="12"
            y={zeroY + 4}
            fill="var(--text-muted)"
            fontSize="12"
            className="tabular-nums"
          >
            0
          </text>

          <path d={areaActual} fill="url(#burnPaceFill)" />
          <path d={gapPolygon} fill={meta.lineColor} fillOpacity="0.12" />
          <path
            d={pathIdeal}
            fill="none"
            stroke="var(--text-muted)"
            strokeWidth="2"
            strokeDasharray="6 5"
            strokeLinecap="round"
          />
          <path
            d={pathActual}
            fill="none"
            stroke={meta.lineColor}
            strokeWidth="3.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {actual.map((v, i) => (
            <g key={labels[i]}>
              <circle
                cx={xFor(i)}
                cy={yFor(v)}
                r="5"
                fill="var(--surface)"
                stroke={meta.lineColor}
                strokeWidth="2.75"
              />
              <text
                x={xFor(i)}
                y="186"
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="13"
              >
                {labels[i]}
              </text>
            </g>
          ))}

          <g>
            <rect
              x={540 - pillW}
              y="6"
              width={pillW}
              height="26"
              rx="13"
              fill={meta.tint}
              stroke={
                result.status === "on_track"
                  ? "var(--border)"
                  : meta.borderAccent
              }
            />
            <text
              x={540 - pillW / 2}
              y="23"
              textAnchor="middle"
              fill={meta.textColor}
              fontSize="12"
              fontWeight="600"
            >
              {paceLabel}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
