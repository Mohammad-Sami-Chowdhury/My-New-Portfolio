"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Glass } from "glisse";
import { Button } from "@/components/ui/button";
import Nav from "./Nav";
import MobileNav from "./MobileNav";

const SITE_NAME = "Mohammad Sami Chowdhury";
const ADMIN_ROUTE = "/sami-control-room-7x9k";

const PAGE_TITLES = {
  "/": "Home",
  "/projects": "Projects",
  "/contact": "Contact",
  "/resume": "Resume",
  "/services": "Services",
  "/snippets": "Code Snippets",
  "/vcard": "Digital Business Card",
  "/ai": "SamiAI",
  "/admin": "Admin Dashboard",
  "/admin/login": "Admin Login",
  "/sami-control-room-7x9k": "Admin Login",
  "/admin/projects": "Manage Projects",
  "/admin/blog": "Manage Blog",
};

const getReadableTitle = (pathname) => {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];

  const lastSegment = pathname.split("/").filter(Boolean).pop() || "Home";

  return lastSegment
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const Header = () => {
  const pathname = usePathname();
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

  useEffect(() => {
    if (pathname === "/blog" || pathname.startsWith("/blog/")) {
      return;
    }

    document.title = `${getReadableTitle(pathname)} | ${SITE_NAME}`;
  }, [pathname]);

  return (
    <header
      className="sticky top-0 z-50 px-3 pt-3 sm:px-6"
      style={{ color: "var(--foreground)" }}
    >
      <Glass
        className="sami-navbar-glass container mx-auto flex min-h-[64px] max-w-7xl items-center justify-between gap-4 rounded-full border px-4 sm:min-h-[70px] sm:px-6 xl:min-h-[76px]"
        style={{
          borderRadius: 999,
          "--lg-glass": "rgba(8,13,11,.42)",
          "--lg-glass-depth": 0.55,
          "--lg-glass-bend": 1.7,
          "--lg-glass-dispersion": 1.4,
          "--lg-glass-zoom": 1.29 + 0.16 * lift,
          "--lg-blur": "0px",
          "--lg-filter": "saturate(1)",
          "--lg-glass": "rgb(255 255 255 / 0.03)",
          "--lg-rim-shine": held ? 1 : 0.8,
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
