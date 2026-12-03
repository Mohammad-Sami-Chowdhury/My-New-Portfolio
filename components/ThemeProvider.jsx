"use client";
import { createContext, useContext, useEffect, useState } from "react";
const ThemeContext = createContext(null);

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16)).join(" ");
}
export const accentColors = [
  { name: "Emerald", value: "#00E187" }, { name: "Purple", value: "#A855F7" },
  { name: "Blue", value: "#3B82F6" }, { name: "Rose", value: "#F43F5E" },
  { name: "Orange", value: "#F97316" }, { name: "Cyan", value: "#06B6D4" },
  { name: "Yellow", value: "#EAB308" }, { name: "Pink", value: "#EC4899" },
];
export function ThemeProvider({ children }) {
  const [accent, setAccent] = useState("#00E187");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("sami-theme-accent");
      if (accentColors.some((item) => item.value === saved)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- Read the saved theme after hydration to avoid SSR/client mismatch.
        setAccent(saved);
      }
    } catch (error) {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Complete browser storage hydration.
    setReady(true);
  }, []);
  useEffect(() => {
    document.documentElement.style.setProperty("--accent", accent);
    document.documentElement.style.setProperty("--accent-rgb", hexToRgb(accent));
    document.documentElement.style.setProperty("--accent-hover", accent);
    if (ready) {
      try { localStorage.setItem("sami-theme-accent", accent); } catch (error) {}
    }
  }, [accent, ready]);
  return <ThemeContext.Provider value={{ accent, setAccent, ready }}>{children}</ThemeContext.Provider>;
}
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
