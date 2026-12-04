"use client";
import { useSyncExternalStore } from "react";
const modes = ["light", "dark", "sapphire"] as const;
function subscribe(update: () => void) {
  window.addEventListener("svk-theme-change", update);
  return () => window.removeEventListener("svk-theme-change", update);
}
export function ThemePicker() {
  const theme = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme ?? "dark",
    () => "dark",
  );
  return (
    <div className="palette-picker" role="group" aria-label="Color theme">
      {modes.map((mode) => (
        <button
          type="button"
          key={mode}
          aria-label={mode + " theme"}
          aria-pressed={theme === mode}
          title={mode[0].toUpperCase() + mode.slice(1)}
          onClick={() => {
            document.documentElement.dataset.theme = mode;
            document.documentElement.classList.toggle("dark", mode !== "light");
            try {
              localStorage.setItem("svk-theme", mode);
            } catch {}
            window.dispatchEvent(new Event("svk-theme-change"));
          }}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            {mode === "light" ? (
              <>
                <circle cx="12" cy="12" r="3.5" />
                <path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2" />
              </>
            ) : mode === "dark" ? (
              <path d="M20 14a8.4 8.4 0 0 1-10-10 8.5 8.5 0 1 0 10 10Z" />
            ) : (
              <path
                fill="none"
                stroke="currentColor"
                d="m3 9 4-5h10l4 5-9 12z M3 9h18 M9 9l3 12 3-12"
              />
            )}
          </svg>
        </button>
      ))}
    </div>
  );
}
