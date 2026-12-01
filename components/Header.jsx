"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { ResponsiveGlass as Glass, ResponsiveButton as Button } from "@/components/ResponsiveGlisse";
import Nav from "./Nav";
import MobileNav from "./MobileNav";

const ADMIN_ROUTE = "/sami-control-room-7x9k";

const Header = () => {
  const router = useRouter();
  const logoTapCount = useRef(0);
  const logoTapTimer = useRef(null);

  useEffect(() => {
    const handleAdminShortcut = (event) => {
      if (
        event.ctrlKey &&
        event.shiftKey &&
        event.key.toLowerCase() === "a" &&
        !event.repeat
      ) {
        event.preventDefault();
        router.push(ADMIN_ROUTE);
      }
    };

    window.addEventListener("keydown", handleAdminShortcut);

    return () => {
      window.removeEventListener("keydown", handleAdminShortcut);
    };
  }, [router]);

  useEffect(() => {
    return () => {
      if (logoTapTimer.current) {
        window.clearTimeout(logoTapTimer.current);
      }
    };
  }, []);

  const handleLogoTap = (event) => {
    logoTapCount.current += 1;

    if (logoTapTimer.current) {
      window.clearTimeout(logoTapTimer.current);
    }

    if (logoTapCount.current >= 5) {
      event.preventDefault();
      logoTapCount.current = 0;
      logoTapTimer.current = null;
      router.push(ADMIN_ROUTE);
      return;
    }

    logoTapTimer.current = window.setTimeout(() => {
      logoTapCount.current = 0;
      logoTapTimer.current = null;
    }, 3000);
  };

  return (
    <header
      className="sticky top-0 z-50 px-3 pt-3 sm:px-6"
      style={{ color: "var(--foreground)" }}
    >
      <Glass
        className="sami-navbar-glass container mx-auto flex min-h-[64px] max-w-7xl items-center justify-between gap-4 rounded-full border px-4 sm:min-h-[70px] sm:px-6 xl:min-h-[76px]"
        style={{
          borderRadius: 999,
          "--lg-glass-depth": 0.55,
          "--lg-glass-bend": 1.7,
          "--lg-glass-dispersion": 1.4,
          "--lg-glass-zoom": 1.29,
          "--lg-blur": "0px",
          "--lg-filter": "saturate(1)",
          "--lg-glass": "rgb(255 255 255 / 0.03)",
          "--lg-rim-shine": 0.8,
        }}
      >
        <Link
          href="/"
          onClick={handleLogoTap}
          className="group flex shrink-0 items-center gap-2"
          aria-label="Sami Dev home"
        >
          <span className="whitespace-nowrap text-2xl font-semibold tracking-tight sm:text-3xl">
            Sami Dev
            <span className="text-accent transition-opacity group-hover:opacity-70">
              .
            </span>
          </span>
        </Link>

        <div className="hidden min-w-0 items-center gap-4 xl:flex">
          <Nav />

          <Button
            size="lg"
            icon={<Sparkles />}
            className="shrink-0"
            aria-label="Open SamiAI"
            onClick={() => router.push("/ai")}
          >
            SamiAI
          </Button>
        </div>

        <div className="flex items-center xl:hidden">
          <MobileNav />
        </div>
      </Glass>
    </header>
  );
};

export default Header;
