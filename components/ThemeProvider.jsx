"use client";

import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

export const accentColors = [
  { name: "Emerald", value: "#00E187" },
  { name: "Purple", value: "#A855F7" },
  { name: "Blue", value: "#3B82F6" },
  { name: "Rose", value: "#F43F5E" },
  { name: "Orange", value: "#F97316" },
  { name: "Cyan", value: "#06B6D4" },
  { name: "Yellow", value: "#EAB308" },
  { name: "Pink", value: "#EC4899" },
];

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState("dark");
  const [accent, setAccent] = useState("#00E187");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const savedMode = localStorage.getItem("sami-theme-mode");
      const savedAccent = localStorage.getItem("sami-theme-accent");
      if (savedMode === "light" || savedMode === "dark") setMode(savedMode);
      if (accentColors.some((item) => item.value === savedAccent)) setAccent(savedAccent);
    } catch (error) {
      // Keep the default theme when browser storage is unavailable.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = mode;
    root.style.setProperty("--accent", accent);
    root.style.setProperty("--accent-hover", accent);
    if (ready) {
      try {
        localStorage.setItem("sami-theme-mode", mode);
        localStorage.setItem("sami-theme-accent", accent);
      } catch (error) {
        // Theme still works for the current session.
      }
    }
  }, [mode, accent, ready]);

  const value = {
    mode,
    accent,
    ready,
    toggleMode: () => setMode((current) => current === "dark" ? "light" : "dark"),
    setAccent,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
