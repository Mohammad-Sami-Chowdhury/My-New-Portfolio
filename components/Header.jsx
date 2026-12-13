"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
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

const HOME_LINKS = [
  { name: "Home", path: "/" },
  { name: "Services", path: "/services" },
  { name: "Projects", path: "/projects" },
  { name: "Blog", path: "/blog" },
  { name: "Resume", path: "/resume" },
  { name: "Contact", path: "/contact" },
];

const getReadableTitle = (pathname) => {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  const lastSegment = pathname.split("/").filter(Boolean).pop() || "Home";
  return lastSegment.replace(/[-_]/g, " ").replace(/\b\w/g, (character) => character.toUpperCase());
};

const Header = () => {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const router = useRouter();
  const logoTapCount = useRef(0);
  const logoTapTimer = useRef(null);

  useEffect(() => {
    const handleAdminShortcut = (event) => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "a" && !event.repeat) {
        event.preventDefault();
        router.push(ADMIN_ROUTE);
      }
    };
    window.addEventListener("keydown", handleAdminShortcut);
    return () => window.removeEventListener("keydown", handleAdminShortcut);
  }, [router]);

  useEffect(() => () => {
    if (logoTapTimer.current) window.clearTimeout(logoTapTimer.current);
  }, []);

  const handleLogoTap = (event) => {
    logoTapCount.current += 1;
    if (logoTapTimer.current) window.clearTimeout(logoTapTimer.current);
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
    if (pathname === "/blog" || pathname.startsWith("/blog/")) return;
    document.title = `${getReadableTitle(pathname)} | ${SITE_NAME}`;
  }, [pathname]);

  return (
    <header
      className={isHome ? "absolute inset-x-0 top-0 z-50 px-[5.5%] pt-6 sm:pt-7" : "sticky top-0 z-50 px-3 pt-3 sm:px-6"}
      style={{ color: "var(--foreground)" }}
    >
      <div
        className={isHome
          ? "mx-auto flex min-h-[64px] max-w-[1536px] items-center justify-between gap-4 sm:min-h-[76px]"
          : "container mx-auto flex min-h-[64px] max-w-7xl items-center justify-between gap-4 rounded-full border px-4 sm:min-h-[70px] sm:px-6 xl:min-h-[76px]"}
        style={isHome ? undefined : {
          borderColor: "color-mix(in srgb, var(--border) 78%, transparent)",
          backgroundColor: "color-mix(in srgb, var(--page-bg) 50%, transparent)",
          backdropFilter: "blur(24px) saturate(180%)",
          WebkitBackdropFilter: "blur(24px) saturate(180%)",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.12)",
        }}
      >
        <Link href="/" onClick={handleLogoTap} className="group flex shrink-0 items-center gap-2" aria-label="Sami Dev home">
          <span className="whitespace-nowrap text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Sami Dev<span className="text-accent transition-opacity group-hover:opacity-70">.</span>
          </span>
        </Link>

        {isHome ? (
          <>
            <nav aria-label="Main navigation" className="hidden items-center gap-9 lg:flex">
              {HOME_LINKS.map(({ name, path }) => (
                <Link key={path} href={path} className="group relative py-2 text-[15px] font-medium text-white/75 transition hover:text-white">
                  {path === "/" && <span className="absolute -left-5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-accent" />}
                  {name}
                </Link>
              ))}
            </nav>
            <Link href="/contact" className="hidden min-h-[46px] items-center gap-2 rounded-full border border-accent/75 px-5 text-sm font-medium text-white transition hover:bg-accent hover:text-[#101010] lg:inline-flex">
              Get in Touch <ArrowUpRight size={16} className="text-accent group-hover:text-[#101010]" />
            </Link>
            <div className="flex items-center lg:hidden">
              <MobileNav />
            </div>
          </>
        ) : (
          <>
            <div className="hidden min-w-0 items-center gap-4 xl:flex">
              <Nav />
              <Link href="/ai" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-accent px-4 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-black">
                <Sparkles size={16} /> SamiAI
              </Link>
            </div>
            <div className="flex items-center xl:hidden">
              <MobileNav />
            </div>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
