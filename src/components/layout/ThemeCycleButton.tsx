"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";

const CYCLE_ORDER = ["light", "dark", "system"] as const;
type ThemeMode = (typeof CYCLE_ORDER)[number];

const LABELS: Record<ThemeMode, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

export function ThemeCycleButton() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const current: ThemeMode =
    mounted && (theme === "light" || theme === "dark" || theme === "system")
      ? theme
      : "system";

  const handleCycle = () => {
    const idx = CYCLE_ORDER.indexOf(current);
    const next = CYCLE_ORDER[(idx + 1) % CYCLE_ORDER.length]!;
    setTheme(next);
  };

  const label = `Theme: ${LABELS[current]} (click to change)`;

  return (
    <button
      type="button"
      onClick={handleCycle}
      title={label}
      aria-label={label}
      className="inline-flex items-center justify-center h-9 w-9 rounded-full border transition-colors hover:border-[var(--good)] focus-visible:outline-2 focus-visible:outline-[var(--good)] focus-visible:outline-offset-2 shrink-0"
      style={{
        background: "var(--surface-subtle)",
        borderColor: "var(--border)",
        color: "var(--text)",
      }}
    >
      {current === "light" && <Sun className="h-4 w-4" aria-hidden="true" />}
      {current === "dark" && <Moon className="h-4 w-4" aria-hidden="true" />}
      {current === "system" && (
        <Monitor className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
