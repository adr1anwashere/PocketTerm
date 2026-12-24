"use client";

import * as React from "react";

interface WarmSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  valueLabel: string;
  minLabel: string;
  maxLabel: string;
  onChange: (value: number) => void;
}

export function WarmSlider({
  id,
  label,
  value,
  min,
  max,
  step,
  valueLabel,
  minLabel,
  maxLabel,
  onChange,
}: WarmSliderProps) {
  const clamped = Math.min(max, Math.max(min, value));
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5 text-[13px]">
        <label htmlFor={id} style={{ color: "var(--text)" }}>
          {label}
        </label>
        <span className="tabular-nums font-semibold text-[14px]">
          {valueLabel}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={clamped}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-slider w-full"
        style={{
          background: `linear-gradient(to right, var(--good) 0%, var(--good) ${pct}%, var(--border) ${pct}%, var(--border) 100%)`,
        }}
      />
      <div
        className="flex justify-between mt-1 text-[13px] tabular-nums"
        style={{ color: "var(--text-muted)" }}
      >
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}
