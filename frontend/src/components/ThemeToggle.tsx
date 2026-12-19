import { Monitor, Moon, Sun } from "lucide-react";

import type { ThemePreference } from "../hooks/useTheme";

interface ThemeToggleProps {
  preference: ThemePreference;
  onChange: (next: ThemePreference) => void;
}

const OPTIONS: ReadonlyArray<{
  value: ThemePreference;
  label: string;
  Icon: typeof Sun;
}> = [
  { value: "light", label: "Light mode", Icon: Sun },
  { value: "system", label: "System mode", Icon: Monitor },
  { value: "dark", label: "Dark mode", Icon: Moon },
];

export function ThemeToggle({ preference, onChange }: ThemeToggleProps) {
  return (
    <div
      role="group"
      aria-label="Theme mode"
      className="inline-flex items-center rounded-lg p-0.5"
      style={{ background: "var(--surface-subtle)" }}
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = preference === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            aria-label={label}
            aria-pressed={active}
            title={label}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md transition"
            style={{
              background: active ? "var(--surface-active)" : "transparent",
              color: active ? "var(--text-primary)" : "var(--text-muted)",
              boxShadow: active ? "0 1px 2px rgba(15, 23, 42, 0.08)" : "none",
            }}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
