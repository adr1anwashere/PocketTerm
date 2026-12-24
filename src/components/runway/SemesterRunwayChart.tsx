"use client";

import {
  formatCompactCurrency,
  type CurrencyCode,
  type RunwayResult,
} from "@/engine";

interface SemesterRunwayChartProps {
  result: RunwayResult;
  currency: CurrencyCode;
}

export function SemesterRunwayChart({
  result,
  currency,
}: SemesterRunwayChartProps) {
  const { weeklyBalances } = result;
  const count = weeklyBalances.length;

  const rawMin = Math.min(0, ...weeklyBalances);
  const rawMax = Math.max(100, ...weeklyBalances);
  const span = Math.max(120, rawMax - rawMin);
  const pad = span * 0.14;
  const minV = rawMin - pad;
  const maxV = rawMax + pad;

  const leftX = 76;
  const rightX = 700;
  const topY = 20;
  const botY = 202;

  const xFor = (i: number) =>
    leftX + (count > 1 ? (i / (count - 1)) * (rightX - leftX) : 0);
  const yFor = (v: number) =>
    botY - ((v - minV) / (maxV - minV)) * (botY - topY);

  const zeroY = yFor(0);
  const linePath = weeklyBalances
    .map((v, i) => `${i === 0 ? "M" : "L"} ${xFor(i).toFixed(1)} ${yFor(v).toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L ${xFor(count - 1).toFixed(1)} ${zeroY.toFixed(1)} L ${xFor(0).toFixed(1)} ${zeroY.toFixed(1)} Z`;

  const ticks = Array.from(
    { length: 4 },
    (_, i) => minV + (i / 3) * (maxV - minV)
  );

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
          viewBox="0 0 724 236"
          className="w-full h-60 overflow-visible"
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
                    y="224"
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
        </svg>
      </div>
    </div>
  );
}
