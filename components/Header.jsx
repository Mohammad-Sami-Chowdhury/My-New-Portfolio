"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Moon, Sun, Palette, Check } from "lucide-react";

import { Button } from "./ui/button";
import Nav from "./Nav";
import MobileNav from "./MobileNav";
import { accentColors, useTheme } from "./ThemeProvider";

const ThemeControls = ({ compact = false }) => {
  const { mode, toggleMode, accent, setAccent, ready } = useTheme();
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        title={mode === "dark" ? "Light mode" : "Dark mode"}
        onClick={toggleMode}
      >
        {mode === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        {!compact && <span className="ml-2">{mode === "dark" ? "Light" : "Dark"}</span>}
      </Button>
      <div className="relative">
        <Button
          type="button"
          size="sm"
          variant="outline"
          aria-label="Choose accent color"
          title="Accent colors"
          onClick={() => setPaletteOpen((open) => !open)}
        >
          <Palette size={17} />
        </Button>
        {paletteOpen && (
          <div className="absolute right-0 top-full z-50 mt-3 w-52 rounded-xl border p-3 shadow-2xl"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
              Accent color
            </p>
            <div className="grid grid-cols-4 gap-3">
              {accentColors.map((color) => (
                <button
                  key={color.name}
                  type="button"
                  title={color.name}
                  aria-label={color.name}
                  onClick={() => { setAccent(color.value); setPaletteOpen(false); }}
                  className="flex h-9 w-9 items-center justify-center rounded-full ring-offset-2 transition hover:scale-110"
                  style={{ backgroundColor: color.value, outline: accent === color.value ? "2px solid var(--foreground)" : "none", outlineOffset: "3px" }}
                >
                  {accent === color.value && <Check size={17} className="text-white" />}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const Header = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/auth/status", { method: "GET", cache: "no-store" });
        const data = await response.json();
        if (active) setIsAuthenticated(data.authenticated === true);
      } catch (error) {
        if (active) setIsAuthenticated(false);
      } finally {
        if (active) setAuthChecked(true);
      }
    };
    checkAuth();
    return () => { active = false; };
  }, [pathname]);

  const handleAuthClick = async () => {
    if (!isAuthenticated) { router.push("/admin/login"); return; }
    setLoggingOut(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout failed");
      setIsAuthenticated(false);
      router.replace("/");
      router.refresh();
    } catch (error) {
      alert("Logout failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="border-b py-8 xl:py-4" style={{ color: "var(--foreground)", borderColor: "var(--border)" }}>
      <div className="container mx-auto flex items-center justify-between gap-3">
        <Link href="/">
          <h1 className="text-2xl font-semibold lg:text-4xl">
            Sami Dev<span className="text-accent">.</span>
          </h1>
        </Link>

        <div className="hidden items-center gap-5 xl:flex">
          <Nav />
          <ThemeControls />
          <Link href="/ai"><Button>SamiAI</Button></Link>
          {authChecked && (
            <Button variant="outline" onClick={handleAuthClick} disabled={loggingOut}>
              {loggingOut ? "Logging out..." : isAuthenticated ? "Logout" : "Login"}
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <ThemeControls compact />
          <Link href="/ai"><Button size="sm">SamiAI</Button></Link>
          {authChecked && (
            <Button variant="outline" size="sm" onClick={handleAuthClick} disabled={loggingOut}>
              {loggingOut ? "..." : isAuthenticated ? "Logout" : "Login"}
            </Button>
          )}
          <MobileNav />
        </div>
      </div>
    </header>
  );
};

export default Header;
