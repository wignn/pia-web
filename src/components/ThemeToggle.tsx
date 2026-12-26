"use client";

import { IconMoon, IconSun } from "@tabler/icons-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const current =
      document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(current);
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("orpia-theme", next);
    } catch {
      // Ignore storage failures in restricted browser modes.
    }
    setTheme(next);
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
    >
      {theme === "light" ? (
        <IconMoon size={16} stroke={1.7} aria-hidden="true" />
      ) : (
        <IconSun size={16} stroke={1.7} aria-hidden="true" />
      )}
      <span className="theme-label">{theme === "light" ? "Dark" : "Light"}</span>
    </button>
  );
}
