"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowDownUp, RotateCcw } from "lucide-react";
import {
  PERSONA_LIST,
  type CurrencyCode,
  type StudentPersona,
} from "@/engine";
import { usePocketTerm } from "@/store/PocketTermContext";
import { PocketTermLogo } from "@/components/brand/PocketTermLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { DataPortabilityModal } from "@/components/layout/DataPortabilityModal";

const NAV_TABS = [
  { href: "/app", label: "Allowance Optimizer" },
  { href: "/app/runway", label: "Semester Runway" },
  { href: "/app/lab", label: "Tuition & Risk Lab" },
] as const;

const CURRENCIES: CurrencyCode[] = ["USD", "SGD", "EUR", "IDR"];

export function WorkbenchShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, selectPersona, setCurrency, resetToPreset } = usePocketTerm();
  const [dataModalOpen, setDataModalOpen] = React.useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className="border-b px-4 sm:px-6 py-3.5"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="max-w-6xl mx-auto flex flex-wrap xl:flex-nowrap items-center justify-between gap-x-4 gap-y-3">
          {/* Brand + Desktop Tabs */}
          <div className="flex items-center gap-4 min-w-0">
            <PocketTermLogo />
            <nav
              aria-label="Workbench sections"
              className="hidden lg:flex items-center gap-1 text-[13px] font-medium"
            >
              {NAV_TABS.map((tab) => {
                const active = pathname === tab.href;
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className="rounded-full px-3.5 py-1.5 transition-colors whitespace-nowrap"
                    style={
                      active
                        ? {
                            background: "var(--good-tint)",
                            color: "var(--good)",
                            fontWeight: 600,
                          }
                        : {
                            color: "var(--text-muted)",
                          }
                    }
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Global Workbench Controls */}
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <select
              aria-label="Student persona preset"
              value={state.personaId}
              onChange={(e) =>
                selectPersona(e.target.value as StudentPersona["id"])
              }
              className="rounded-full px-3.5 py-1.5 font-medium cursor-pointer border max-w-full focus-visible:outline-2 focus-visible:outline-[var(--good)]"
              style={{
                background: "var(--surface-subtle)",
                color: "var(--text)",
                borderColor: "var(--border)",
              }}
            >
              {PERSONA_LIST.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {p.subtitle.split(" · ")[0]} ({p.currency})
                </option>
              ))}
            </select>

            <div
              role="group"
              aria-label="Currency selector"
              className="inline-flex items-center rounded-full p-1 border"
              style={{
                background: "var(--surface-subtle)",
                borderColor: "var(--border)",
              }}
            >
              {CURRENCIES.map((code) => {
                const active = state.currency === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    aria-pressed={active}
                    className="rounded-full px-2.5 py-0.5 text-[12px] font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-[var(--good)]"
                    style={
                      active
                        ? {
                            background: "var(--surface)",
                            color: "var(--good)",
                            boxShadow: "var(--shadow)",
                          }
                        : {
                            color: "var(--text-muted)",
                          }
                    }
                  >
                    {code}
                  </button>
                );
              })}
            </div>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setDataModalOpen(true)}
              title="Export or import JSON/CSV"
              aria-label="Export or import JSON/CSV"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold border transition-colors hover:border-[var(--good)] focus-visible:outline-2 focus-visible:outline-[var(--good)]"
              style={{
                background: "var(--surface-subtle)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            >
              <ArrowDownUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Backup</span>
            </button>

            <button
              type="button"
              onClick={resetToPreset}
              title="Reset to persona defaults"
              aria-label="Reset to persona defaults"
              className="inline-flex items-center justify-center rounded-full p-2 border transition-colors hover:border-[var(--good)] focus-visible:outline-2 focus-visible:outline-[var(--good)]"
              style={{
                background: "var(--surface-subtle)",
                borderColor: "var(--border)",
                color: "var(--text-muted)",
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Scrollable Tab Strip */}
        <nav
          aria-label="Workbench sections mobile"
          className="lg:hidden mt-3 pt-3 border-t flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-[13px] font-medium"
          style={{ borderColor: "var(--border)" }}
        >
          {NAV_TABS.map((tab) => {
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="rounded-full px-3.5 py-1.5 transition-colors shrink-0"
                style={
                  active
                    ? {
                        background: "var(--good-tint)",
                        color: "var(--good)",
                        fontWeight: 600,
                      }
                    : {
                        color: "var(--text-muted)",
                      }
                }
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>

      <DataPortabilityModal
        open={dataModalOpen}
        onClose={() => setDataModalOpen(false)}
      />
    </div>
  );
}
