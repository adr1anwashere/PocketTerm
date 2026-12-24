"use client";

import * as React from "react";
import {
  ArrowDownUp,
  Check,
  ChevronDown,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";
import {
  CURRENCY_CONFIG,
  PERSONA_LIST,
  type CurrencyCode,
  type StudentPersona,
} from "@/engine";

const CURRENCIES: CurrencyCode[] = ["USD", "SGD", "EUR", "IDR"];

/**
 * Shared accessible dropdown menu hook:
 * - Closes on outside pointerdown or Escape (returning focus to trigger)
 * - ArrowDown / ArrowUp / Home / End keyboard navigation across [role="menuitem"]
 * - Closes cleanly on Tab away
 */
function useAccessibleMenu() {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  const close = React.useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  React.useEffect(() => {
    if (!open) return;

    // Move focus to first menuitem when opened via keyboard/click
    const items = menuRef.current?.querySelectorAll<HTMLElement>(
      '[role="menuitem"], [role="menuitemradio"]'
    );
    items?.[0]?.focus();

    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        close(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close(true);
        return;
      }
      if (e.key === "Tab") {
        close(false);
        return;
      }
      if (!menuRef.current) return;
      const list = Array.from(
        menuRef.current.querySelectorAll<HTMLElement>(
          '[role="menuitem"], [role="menuitemradio"]'
        )
      );
      if (list.length === 0) return;
      const currentIdx = list.indexOf(document.activeElement as HTMLElement);

      if (e.key === "ArrowDown") {
        e.preventDefault();
        list[(currentIdx + 1 + list.length) % list.length]?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        list[(currentIdx - 1 + list.length) % list.length]?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        list[0]?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        list[list.length - 1]?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, close]);

  return { open, setOpen, close, containerRef, triggerRef, menuRef };
}

/* ============================================================================
   1. Currency Dropdown Menu
   ============================================================================ */
interface CurrencyMenuProps {
  currency: CurrencyCode;
  onSelect: (code: CurrencyCode) => void;
}

export function CurrencyMenu({ currency, onSelect }: CurrencyMenuProps) {
  const { open, setOpen, close, containerRef, triggerRef, menuRef } =
    useAccessibleMenu();

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Currency: ${currency} (click to change)`}
        className="inline-flex items-center gap-1.5 h-9 rounded-full px-3 text-[13px] font-semibold tabular-nums border transition-colors hover:border-[var(--good)] focus-visible:outline-2 focus-visible:outline-[var(--good)] focus-visible:outline-offset-2"
        style={{
          background: "var(--surface-subtle)",
          borderColor: open ? "var(--good)" : "var(--border)",
          color: "var(--text)",
        }}
      >
        <span>{currency}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          style={{ color: "var(--text-muted)" }}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-label="Select currency"
          className="absolute right-0 mt-2 w-40 p-1.5 border z-50"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
            borderRadius: "16px",
            boxShadow: "var(--shadow)",
          }}
        >
          {CURRENCIES.map((code) => {
            const active = code === currency;
            const meta = CURRENCY_CONFIG[code];
            return (
              <button
                key={code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  onSelect(code);
                  close(true);
                }}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 text-[13px] font-medium rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-[var(--good)]"
                style={{
                  background: active ? "var(--good-tint)" : "transparent",
                  color: active ? "var(--good)" : "var(--text)",
                }}
              >
                <span className="inline-flex items-center gap-2 tabular-nums">
                  <span className="font-semibold">{code}</span>
                  <span style={{ color: "var(--text-muted)" }}>
                    {meta.symbol}
                  </span>
                </span>
                {active && (
                  <Check
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   2. Profile Avatar/Name Dropdown Menu (Profiles + Backup + Reset Data)
   ============================================================================ */
interface ProfileMenuProps {
  activePersonaId: StudentPersona["id"];
  onSelectPersona: (id: StudentPersona["id"]) => void;
  onOpenBackup: () => void;
  onRequestReset: () => void;
}

export function ProfileMenu({
  activePersonaId,
  onSelectPersona,
  onOpenBackup,
  onRequestReset,
}: ProfileMenuProps) {
  const { open, setOpen, close, containerRef, triggerRef, menuRef } =
    useAccessibleMenu();

  const activePersona =
    PERSONA_LIST.find((p) => p.id === activePersonaId) ?? PERSONA_LIST[0]!;

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Profile menu: ${activePersona.name}`}
        className="inline-flex items-center gap-2 h-9 rounded-full pl-1.5 pr-3 text-[13px] font-semibold border transition-colors hover:border-[var(--good)] focus-visible:outline-2 focus-visible:outline-[var(--good)] focus-visible:outline-offset-2"
        style={{
          background: "var(--surface-subtle)",
          borderColor: open ? "var(--good)" : "var(--border)",
          color: "var(--text)",
        }}
      >
        <span
          className="inline-flex items-center justify-center h-6 w-6 rounded-full text-[12px] font-bold shrink-0"
          style={{
            background: "var(--good)",
            color: "var(--surface)",
          }}
          aria-hidden="true"
        >
          {activePersona.name.charAt(0)}
        </span>
        <span className="max-[420px]:hidden">{activePersona.name}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          style={{ color: "var(--text-muted)" }}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-label="Profile and data options"
          className="absolute right-0 mt-2 w-72 p-1.5 border z-50"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
            borderRadius: "16px",
            boxShadow: "var(--shadow)",
          }}
        >
          <div
            className="px-3 py-1.5 text-[12px] font-semibold uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            Student Profile
          </div>

          {PERSONA_LIST.map((p) => {
            const active = p.id === activePersonaId;
            return (
              <button
                key={p.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  onSelectPersona(p.id);
                  close(true);
                }}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-[13px] rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-[var(--good)]"
                style={{
                  background: active ? "var(--good-tint)" : "transparent",
                  color: active ? "var(--good)" : "var(--text)",
                }}
              >
                <div className="min-w-0">
                  <div className="font-semibold truncate">
                    {p.name} · {p.subtitle.split(" · ")[0]} ({p.currency})
                  </div>
                </div>
                {active && (
                  <Check
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}

          <div
            className="my-1.5 border-t"
            style={{ borderColor: "var(--border)" }}
            role="separator"
          />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              close(false);
              onOpenBackup();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium rounded-xl transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--good)]"
            style={{ color: "var(--text)" }}
          >
            <ArrowDownUp
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: "var(--text-muted)" }}
              aria-hidden="true"
            />
            <span>Backup</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              close(false);
              onRequestReset();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-semibold rounded-xl transition-colors hover:bg-[var(--risk-tint)] focus-visible:outline-2 focus-visible:outline-[var(--good)]"
            style={{ color: "var(--risk-text)" }}
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Reset data</span>
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. Destructive Reset Confirmation Dialog
   ============================================================================ */
interface ResetConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ResetConfirmModal({
  open,
  onCancel,
  onConfirm,
}: ResetConfirmModalProps) {
  const cancelBtnRef = React.useRef<HTMLButtonElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    cancelBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="reset-dialog-title"
      aria-describedby="reset-dialog-desc"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(23, 20, 15, 0.55)" }}
      onClick={onCancel}
    >
      <div
        className="w-card w-full max-w-sm p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <span
            className="inline-flex items-center justify-center h-9 w-9 rounded-full shrink-0"
            style={{
              background: "var(--risk-tint)",
              color: "var(--risk-text)",
            }}
          >
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="reset-dialog-title"
              className="font-display text-lg font-semibold"
            >
              Reset all your data?
            </h2>
            <p
              id="reset-dialog-desc"
              className="text-[14px] mt-1"
              style={{ color: "var(--text-muted)" }}
            >
              Reset all your data? This can&apos;t be undone.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            className="rounded-full px-4 py-2 text-[13px] font-semibold border transition-colors hover:border-[var(--good)] focus-visible:outline-2 focus-visible:outline-[var(--good)]"
            style={{
              background: "var(--surface-subtle)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-full px-4 py-2 text-[13px] font-semibold transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-[var(--good)]"
            style={{
              background: "var(--risk)",
              color: "var(--surface)",
            }}
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
