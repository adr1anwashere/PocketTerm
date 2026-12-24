"use client";

import {
  formatCompactCurrency,
  formatCurrency,
  type CurrencyCode,
  type MonteCarloResult,
} from "@/engine";

interface MonteCarloFanChartProps {
  result: MonteCarloResult;
  currency: CurrencyCode;
  animationKey: string;
}

const MONTH_LABELS = ["Start", "Month 1", "Month 2", "Month 3", "Finals"];

export function MonteCarloFanChart({
  result,
  currency,
  animationKey,
}: MonteCarloFanChartProps) {
  const { p10, p25, p50, p75, p90 } = result;
  const months = p50.length;
  const lastIdx = months - 1;

  // Dynamic Y-axis domain fitted to P10..P90 (do NOT force 0)
  const rawMin = Math.min(...p10);
  const rawMax = Math.max(...p90);
  const span = Math.max(120, rawMax - rawMin);
  const pad = span * 0.14;
  const minV = rawMin - pad;
  const maxV = rawMax + pad;

  const leftX = 76;
  const rightX = 486;
  const topY = 20;
  const botY = 236;

  const xFor = (i: number) =>
    leftX + (lastIdx > 0 ? (i / lastIdx) * (rightX - leftX) : 0);
  const yFor = (v: number) =>
    botY - ((v - minV) / (maxV - minV)) * (botY - topY);

  const makePath = (arr: number[]) =>
    arr
      .map((v, i) => `${i === 0 ? "M" : "L"} ${xFor(i).toFixed(1)} ${yFor(v).toFixed(1)}`)
      .join(" ");

  const makeBand = (upper: number[], lower: number[]) =>
    [
      ...upper.map(
        (v, i) => `${i === 0 ? "M" : "L"} ${xFor(i).toFixed(1)} ${yFor(v).toFixed(1)}`
      ),
      ...[...lower]
        .reverse()
        .map(
          (v, idx) =>
            `L ${xFor(lastIdx - idx).toFixed(1)} ${yFor(v).toFixed(1)}`
        ),
      "Z",
    ].join(" ");

  const bandOuter = makeBand(p90, p10);
  const bandInner = makeBand(p75, p25);
  const path90 = makePath(p90);
  const path50 = makePath(p50);
  const path10 = makePath(p10);

  const ticks = Array.from(
    { length: 4 },
    (_, i) => minV + (i / 3) * (maxV - minV)
  );

  // Collision-safe end-of-line label placement
  const rawY90 = yFor(p90[lastIdx]!);
  const rawY50 = yFor(p50[lastIdx]!);
  const rawY10 = yFor(p10[lastIdx]!);
  let lblY90 = Math.max(topY + 8, rawY90);
  let lblY50 = Math.max(lblY90 + 30, rawY50);
  let lblY10 = Math.max(lblY50 + 30, rawY10);
  if (lblY10 > botY - 4) {
    lblY10 = botY - 4;
    lblY50 = Math.min(lblY50, lblY10 - 30);
    lblY90 = Math.min(lblY90, lblY50 - 30);
  }

  const zeroInside = minV < 0 && maxV > 0;
  const zeroY = yFor(0);
  const finalP10 = p10[lastIdx]!;

  return (
    <div className="w-card lg:col-span-8 p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold">
            1,000-Run Monte Carlo Fan Chart (P10 / P50 / P90)
          </h2>
          <p
            className="text-[14px] font-medium mt-1"
            style={{
              color: finalP10 >= 0 ? "var(--good)" : "var(--risk-text)",
            }}
          >
            {finalP10 >= 0
              ? `In 9 of 10 runs you finish above ${formatCurrency(
                  finalP10,
                  currency,
                  { forceWhole: true }
                )}.`
              : `In 1 of 10 runs you finish below zero (down to ${formatCurrency(
                  finalP10,
                  currency,
                  { forceWhole: true }
                )}).`}
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-3 text-[13px]"
          style={{ color: "var(--text-muted)" }}
        >
          <span className="flex items-center gap-1.5">
            <span
              className="w-3 h-0.5 inline-block"
              style={{ background: "var(--good)" }}
            />
            Median (P50)
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="w-3 h-2.5 rounded-sm inline-block"
              style={{ background: "var(--good)", opacity: 0.36 }}
            />
            P25–P75
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="w-3 h-2.5 rounded-sm inline-block"
              style={{ background: "var(--good)", opacity: 0.18 }}
            />
            P10–P90
          </span>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center min-h-[260px] w-full overflow-hidden">
        <svg
          key={animationKey}
          viewBox="0 0 640 275"
          className="w-full h-full min-h-[260px] overflow-visible"
          role="img"
          aria-label="1,000-run Monte Carlo semester balance fan chart"
        >
          <g>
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

            {zeroInside && (
              <line
                x1={leftX}
                y1={zeroY.toFixed(1)}
                x2={rightX}
                y2={zeroY.toFixed(1)}
                stroke="var(--risk)"
                strokeOpacity="0.55"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
            )}

            <path d={bandOuter} fill="var(--good)" fillOpacity="0.18" />
            <path d={bandInner} fill="var(--good)" fillOpacity="0.22" />
            <path
              d={path90}
              fill="none"
              stroke="var(--good)"
              strokeWidth="1.75"
              strokeDasharray="5 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={path10}
              fill="none"
              stroke="var(--risk)"
              strokeWidth="1.75"
              strokeDasharray="5 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={path50}
              fill="none"
              stroke="var(--good)"
              strokeWidth="3.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {p50.map((v, i) => (
              <g key={i}>
                <circle
                  cx={xFor(i).toFixed(1)}
                  cy={yFor(v).toFixed(1)}
                  r="4.5"
                  fill="var(--surface)"
                  stroke="var(--good)"
                  strokeWidth="2.5"
                />
                <text
                  x={xFor(i).toFixed(1)}
                  y="262"
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  fontSize="13"
                >
                  {MONTH_LABELS[i] ?? `M${i}`}
                </text>
              </g>
            ))}

            {/* Right-side end labels */}
            <text
              x={rightX + 10}
              y={(lblY90 - 4).toFixed(1)}
              fill="var(--text-muted)"
              fontSize="12"
              fontWeight="500"
            >
              Best case P90
            </text>
            <text
              x={rightX + 10}
              y={(lblY90 + 11).toFixed(1)}
              fill="var(--good)"
              fontSize="12"
              fontWeight="700"
              className="tabular-nums"
            >
              {formatCompactCurrency(p90[lastIdx]!, currency)}
            </text>

            <text
              x={rightX + 10}
              y={(lblY50 - 4).toFixed(1)}
              fill="var(--text-muted)"
              fontSize="12"
              fontWeight="500"
            >
              Median
            </text>
            <text
              x={rightX + 10}
              y={(lblY50 + 11).toFixed(1)}
              fill="var(--text)"
              fontSize="12"
              fontWeight="700"
              className="tabular-nums"
            >
              {formatCompactCurrency(p50[lastIdx]!, currency)}
            </text>

            <text
              x={rightX + 10}
              y={(lblY10 - 4).toFixed(1)}
              fill="var(--text-muted)"
              fontSize="12"
              fontWeight="500"
            >
              Worst case P10
            </text>
            <text
              x={rightX + 10}
              y={(lblY10 + 11).toFixed(1)}
              fill="var(--risk-text)"
              fontSize="12"
              fontWeight="700"
              className="tabular-nums"
            >
              {formatCompactCurrency(p10[lastIdx]!, currency)}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
