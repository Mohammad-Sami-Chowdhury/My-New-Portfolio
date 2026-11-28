"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import Nav from "./Nav";
import MobileNav from "./MobileNav";
import { GlassNavbar, GlassButton } from "@/components/sami-glass";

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
      <GlassNavbar
        as="div"
        optical={false}
        className="container mx-auto flex min-h-[64px] max-w-7xl items-center justify-between gap-4 rounded-full border px-4 sm:min-h-[70px] sm:px-6 xl:min-h-[76px]"
        style={{
          borderColor: "color-mix(in srgb, var(--border) 78%, transparent)",
          backgroundColor: "color-mix(in srgb, var(--page-bg) 50%, transparent)",
          backdropFilter: "blur(24px) saturate(180%)",
          WebkitBackdropFilter: "blur(24px) saturate(180%)",
          boxShadow:
            "0 8px 32px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.12)",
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

          <GlassButton
            as="a"
            href="/ai"
            className="min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold text-accent hover:text-black"
          >
            <Sparkles size={16} />
            SamiAI
          </GlassButton>
        </div>

        <div className="flex items-center xl:hidden">
          <MobileNav />
        </div>
      </GlassNavbar>
    </header>
  );
};

export default Header;
