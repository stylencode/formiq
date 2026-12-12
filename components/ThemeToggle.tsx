// components/ThemeToggle.tsx — Light / Bold theme switch (token swap on <html>)
"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "bold";
const STORAGE_KEY = "formiq-theme";
const THEME_COLOR: Record<Theme, string> = { light: "#FFFFFF", bold: "#07080A" };

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "bold") root.setAttribute("data-theme", "bold");
  else root.removeAttribute("data-theme");
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute("content", THEME_COLOR[theme]));
}

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const current: Theme =
      document.documentElement.getAttribute("data-theme") === "bold" ? "bold" : "light";
    setTheme(current);
    applyTheme(current); // sync theme-color meta
    // keep every toggle instance in step
    const onChange = (e: Event) => setTheme((e as CustomEvent<Theme>).detail);
    window.addEventListener("formiq-theme", onChange);
    return () => window.removeEventListener("formiq-theme", onChange);
  }, []);

  const toggle = () => {
    const next: Theme = theme === "bold" ? "light" : "bold";
    setTheme(next);
    applyTheme(next);
    window.dispatchEvent(new CustomEvent<Theme>("formiq-theme", { detail: next }));
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable: theme still applies for this visit */
    }
  };

  const isBold = theme === "bold";
  const label = isBold ? "Bold" : "Light";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Theme: ${label}. Switch to ${isBold ? "Light" : "Bold"}`}
      title={`Switch to ${isBold ? "Light" : "Bold"} theme`}
      className={`h-11 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-medium text-text-muted hover:text-text hover:bg-surface transition-colors ${
        compact ? "w-11" : "px-3"
      }`}
    >
      {isBold ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      )}
      {!compact && <span>{label}</span>}
    </button>
  );
}
