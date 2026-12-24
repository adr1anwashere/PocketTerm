"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";

const OPTIONS = [
  { id: "light", label: "Light", Icon: Sun },
  { id: "dark", label: "Dark", Icon: Moon },
  { id: "system", label: "System", Icon: Monitor },
] as const;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div
      role="group"
      aria-label="Theme mode"
      className="inline-flex items-center rounded-full p-1 border"
      style={{
        background: "var(--surface-subtle)",
        borderColor: "var(--border)",
      }}
    >
      {OPTIONS.map(({ id, label, Icon }) => {
        const active = mounted && theme === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            aria-label={`${label} theme`}
            aria-pressed={active}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--good)] focus-visible:outline-offset-2"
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
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
