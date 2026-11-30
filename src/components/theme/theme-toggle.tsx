"use client";

import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );

  if (!mounted) {
    return (
      <button
        type="button"
        className="grid size-9 place-items-center rounded-lg border border-border text-secondary"
        aria-label="Choose theme"
      >
        <Monitor size={16} />
      </button>
    );
  }

  const nextTheme = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
  const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;

  return (
    <button
      type="button"
      className="grid size-9 place-items-center rounded-lg border border-border text-secondary hover:bg-[var(--surface-hover)] hover:text-primary"
      onClick={() => setTheme(nextTheme)}
      aria-label={`Current theme: ${theme}. Switch to ${nextTheme} theme`}
      title={`Theme: ${theme}`}
    >
      <Icon size={16} />
    </button>
  );
}
