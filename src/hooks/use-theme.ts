import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

function getStorageKey(userId?: string) {
  return userId ? `theme_${userId}` : "theme_guest";
}

function getInitialTheme(userId?: string): Theme {
  if (typeof window === "undefined") return "dark";
  const key = getStorageKey(userId);
  const stored = localStorage.getItem(key) as Theme;
  if (stored === "light" || stored === "dark") return stored;
  // Auto-detect from OS preference if no saved preference
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function useTheme(userId?: string) {
  const [theme, setThemeState] = useState<Theme>(() => getInitialTheme(userId));

  // When userId changes (login/logout), reload that user's saved theme
  useEffect(() => {
    const userTheme = getInitialTheme(userId);
    setThemeState(userTheme);
    applyTheme(userTheme);
  }, [userId]);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Listen for OS preference changes (only if no manual preference saved)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (e: MediaQueryListEvent) => {
      const key = getStorageKey(userId);
      const stored = localStorage.getItem(key);
      if (!stored) {
        const next: Theme = e.matches ? "dark" : "light";
        setThemeState(next);
        applyTheme(next);
      }
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [userId]);

  const setTheme = (newTheme: Theme) => {
    const key = getStorageKey(userId);
    localStorage.setItem(key, newTheme);
    setThemeState(newTheme);
    applyTheme(newTheme);
  };

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
  };

  return { theme, setTheme, toggleTheme };
}

export function applyTheme(theme: Theme) {
  if (typeof window === "undefined") return;
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}
