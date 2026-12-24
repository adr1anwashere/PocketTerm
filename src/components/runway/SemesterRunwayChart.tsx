"use client";

import {
  formatCompactCurrency,
  type CurrencyCode,
  type RunwayResult,
  type SemesterEvent,
} from "@/engine";

interface SemesterRunwayChartProps {
  result: RunwayResult;
  currency: CurrencyCode;
  events: SemesterEvent[];
}

function shortEventLabel(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("tuition") || lower.includes("ukt") || lower.includes("hall")) {
    return lower.includes("#2") || lower.includes("2") ? "Tuition #2" : "Tuition #1";
  }
  if (lower.includes("aid") || lower.includes("scholarship") || lower.includes("stipend") || lower.includes("bursary")) {
    return "Aid Drop";
  }
  if (lower.includes("book")) return "Books";
  if (lower.includes("midterm") || lower.includes("trip")) return "Midterm";
  return name.split(" ").slice(0, 2).join(" ");
}

export function SemesterRunwayChart({
  result,
  currency,
  events,
}: SemesterRunwayChartProps) {
  const { weeklyBalances } = result;
  const count = weeklyBalances.length;

  const rawMin = Math.min(0, ...weeklyBalances);
  const rawMax = Math.max(100, ...weeklyBalances);
  const span = Math.max(120, rawMax - rawMin);
  const padTop = span * 0.22; // extra breathing room for inline event callouts
  const padBot = span * 0.14;
  const minV = rawMin - padBot;
  const maxV = rawMax + padTop;

  // Full-width SVG geometry (tighter side margins)
  const leftX = 68;
  const rightX = 782;
  const topY = 26;
  const botY = 212;

  const xFor = (i: number) =>
    leftX + (count > 1 ? (i / (count - 1)) * (rightX - leftX) : 0);
  const yFor = (v: number) =>
    botY - ((v - minV) / (maxV - minV)) * (botY - topY);

  const zeroY = yFor(0);
  const linePath = weeklyBalances
    .map(
      (v, i) =>
        `${i === 0 ? "M" : "L"} ${xFor(i).toFixed(1)} ${yFor(v).toFixed(1)}`
    )
    .join(" ");
  const areaPath = `${linePath} L ${xFor(count - 1).toFixed(1)} ${zeroY.toFixed(
    1
  )} L ${xFor(0).toFixed(1)} ${zeroY.toFixed(1)} Z`;

  const ticks = Array.from(
    { length: 4 },
    (_, i) => minV + (i / 3) * (maxV - minV)
  );

  // Annotate up to 3 highest-impact active events (largest inflow/outflows) directly on the line
  const annotatedEvents = [...events]
    .filter((e) => e.active && e.week >= 1 && e.week <= count)
    .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
    .slice(0, 3)
    .sort((a, b) => a.week - b.week);

  return (
    <div className="w-card p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">
            16-Week Semester Cash-Flow Runway
          </h2>
          <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
            Lumpy allowance &amp; aid drops vs. tuition installments, books, and
            exam spikes
          </p>
        </div>
        <div
          className="flex items-center gap-4 text-[13px]"
          style={{ color: "var(--text-muted)" }}
        >
          <span className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ background: "var(--good)" }}
            />
            Healthy balance
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ background: "var(--risk)" }}
            />
            Crunch zone (&lt; 0)
          </span>
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox="0 0 800 246"
          className="w-full h-64 overflow-visible"
          role="img"
          aria-label="16-Week Semester Cash-Flow Runway chart"
        >
          <defs>
            <linearGradient id="runwayAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--good)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--good)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Horizontal Y-axis gridlines & compact currency ticks */}
          {ticks.map((t, idx) => {
            const ty = yFor(t);
            return (
              <g key={idx}>
                <line
                  x1={leftX}
                  y1={ty.toFixed(1)}
                  x2={rightX}
                  y2={ty.toFixed(1)}
                  stroke="var(--border)"
                  strokeWidth="1"
                />
                <text
                  x={leftX - 10}
                  y={ty + 4}
                  textAnchor="end"
                  fill="var(--text-muted)"
                  fontSize="12"
                  className="tabular-nums"
                >
                  {formatCompactCurrency(t, currency)}
                </text>
              </g>
            );
          })}

          {/* Shaded terracotta danger zone below zero */}
          {zeroY < botY && (
            <rect
              x={leftX}
              y={zeroY.toFixed(1)}
              width={rightX - leftX}
              height={Math.max(0, botY - zeroY).toFixed(1)}
              fill="var(--risk)"
              fillOpacity="0.1"
              rx="6"
            />
          )}

          <line
            x1={leftX}
            y1={zeroY.toFixed(1)}
            x2={rightX}
            y2={zeroY.toFixed(1)}
            stroke="var(--risk)"
            strokeOpacity="0.55"
            strokeDasharray="5 4"
            strokeLinecap="round"
          />

          <path d={areaPath} fill="url(#runwayAreaFill)" />
          <path
            d={linePath}
            fill="none"
            stroke="var(--good)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Weekly points & X-axis labels */}
          {weeklyBalances.map((v, i) => {
            const isCrunch = v < 0;
            return (
              <g key={i}>
                <circle
                  cx={xFor(i).toFixed(1)}
                  cy={yFor(v).toFixed(1)}
                  r={isCrunch ? 5.5 : 4}
                  fill="var(--surface)"
                  stroke={isCrunch ? "var(--risk)" : "var(--good)"}
                  strokeWidth="2.5"
                />
                {(i % 2 === 0 || i === count - 1) && (
                  <text
                    x={xFor(i).toFixed(1)}
                    y="234"
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontSize="12"
                  >
                    W{i + 1}
                  </text>
                )}
              </g>
            );
          })}

          {/* Inline Event Callouts explaining major spikes & dips */}
          {annotatedEvents.map((ev) => {
            const idx = ev.week - 1;
            const cx = xFor(idx);
            const cy = yFor(weeklyBalances[idx]!);
            const isInflow = ev.amount >= 0;
            const label = `W${ev.week} ${shortEventLabel(ev.name)}`;
            const pillW = Math.max(76, label.length * 6.8 + 16);
            const clampedX = Math.max(
              leftX,
              Math.min(rightX - pillW, cx - pillW / 2)
            );
            const labelY = Math.max(4, cy - 34);
            return (
              <g key={ev.id}>
                <line
                  x1={cx.toFixed(1)}
                  y1={(labelY + 20).toFixed(1)}
                  x2={cx.toFixed(1)}
                  y2={(cy - 6).toFixed(1)}
                  stroke={isInflow ? "var(--good)" : "var(--risk)"}
                  strokeOpacity="0.45"
                  strokeWidth="1.25"
                />
                <rect
                  x={clampedX.toFixed(1)}
                  y={labelY.toFixed(1)}
                  width={pillW}
                  height="21"
                  rx="10.5"
                  fill={isInflow ? "var(--good-tint)" : "var(--risk-tint)"}
                  stroke={isInflow ? "var(--border)" : "var(--risk)"}
                  strokeWidth="0.9"
                />
                <text
                  x={(clampedX + pillW / 2).toFixed(1)}
                  y={(labelY + 14).toFixed(1)}
                  textAnchor="middle"
                  fill={isInflow ? "var(--good)" : "var(--risk-text)"}
                  fontSize="11"
                  fontWeight="600"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
