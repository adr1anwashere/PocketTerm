"use client";

import * as React from "react";
import { Calculator, ChevronDown, ChevronUp } from "lucide-react";

interface MathExplainerProps {
  title: string;
  items: Array<{ label: string; explanation: string }>;
}

export function MathExplainer({ title, items }: MathExplainerProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <section
      className="w-card px-5 py-4"
      style={{ background: "var(--surface)" }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-[var(--good)] rounded-lg"
      >
        <span className="inline-flex items-center gap-2 text-[13px] font-semibold">
          <Calculator
            className="h-4 w-4 shrink-0"
            style={{ color: "var(--good)" }}
            aria-hidden="true"
          />
          <span>{title}</span>
        </span>
        {open ? (
          <ChevronUp
            className="h-4 w-4 shrink-0"
            style={{ color: "var(--text-muted)" }}
            aria-hidden="true"
          />
        ) : (
          <ChevronDown
            className="h-4 w-4 shrink-0"
            style={{ color: "var(--text-muted)" }}
            aria-hidden="true"
          />
        )}
      </button>

      {open && (
        <div
          className="mt-4 pt-4 border-t grid grid-cols-1 md:grid-cols-3 gap-4 text-[13px]"
          style={{ borderColor: "var(--border)" }}
        >
          {items.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="font-semibold" style={{ color: "var(--text)" }}>
                {item.label}
              </div>
              <p
                className="leading-relaxed"
                style={{ color: "var(--text-muted)" }}
              >
                {item.explanation}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
