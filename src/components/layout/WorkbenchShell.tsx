"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePocketTerm } from "@/store/PocketTermContext";
import { PocketTermLogo } from "@/components/brand/PocketTermLogo";
import { ThemeCycleButton } from "@/components/layout/ThemeCycleButton";
import {
  CurrencyMenu,
  ProfileMenu,
  ResetConfirmModal,
} from "@/components/layout/HeaderMenus";
import { DataPortabilityModal } from "@/components/layout/DataPortabilityModal";

const NAV_TABS = [
  { href: "/app", label: "Optimizer", fullLabel: "Allowance Optimizer" },
  { href: "/app/runway", label: "Runway", fullLabel: "Semester Runway" },
  { href: "/app/lab", label: "Risk Lab", fullLabel: "Tuition & Risk Lab" },
] as const;

export function WorkbenchShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, selectPersona, setCurrency, resetToPreset } = usePocketTerm();
  const [dataModalOpen, setDataModalOpen] = React.useState(false);
  const [resetModalOpen, setResetModalOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <header
        className="sticky top-0 z-30 border-b transition-shadow duration-200"
        style={{
          background: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: scrolled ? "var(--shadow)" : "none",
        }}
      >
        {/* Main Single-Row 64px Bar */}
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Zone 1: Left — Brand Lockup */}
          <div className="shrink-0">
            <PocketTermLogo />
          </div>

          {/* Zone 2: Center — Shortened Nav Tabs (>= 700px) */}
          <nav
            aria-label="Workbench sections"
            className="hidden min-[700px]:flex items-center justify-center gap-0.5 min-[1100px]:gap-1.5 text-[13px] font-medium min-w-0"
          >
            {NAV_TABS.map((tab) => {
              const active = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-label={tab.fullLabel}
                  aria-current={active ? "page" : undefined}
                  className="rounded-full px-2.5 min-[1100px]:px-3.5 py-1.5 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--good)] focus-visible:outline-offset-2"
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

          {/* Zone 3: Right — Compact Controls (Currency · Theme · Profile) */}
          <div className="flex items-center gap-2 shrink-0">
            <CurrencyMenu currency={state.currency} onSelect={setCurrency} />
            <ThemeCycleButton />
            <ProfileMenu
              activePersonaId={state.personaId}
              onSelectPersona={selectPersona}
              onOpenBackup={() => setDataModalOpen(true)}
              onRequestReset={() => setResetModalOpen(true)}
            />
          </div>
        </div>

        {/* Mobile Secondary Tab Strip (< 700px only) */}
        <nav
          aria-label="Workbench sections mobile"
          className="min-[700px]:hidden px-4 py-2 border-t flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-[13px] font-medium"
          style={{ borderColor: "var(--border)" }}
        >
          {NAV_TABS.map((tab) => {
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-label={tab.fullLabel}
                aria-current={active ? "page" : undefined}
                className="rounded-full px-3.5 py-1.5 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--good)]"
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

      <ResetConfirmModal
        open={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        onConfirm={() => {
          resetToPreset();
          setResetModalOpen(false);
        }}
      />
    </div>
  );
}
