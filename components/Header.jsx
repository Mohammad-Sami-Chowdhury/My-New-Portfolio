"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles } from "lucide-react";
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
  { name: "About", path: "/resume" },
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
      className="sticky inset-x-0 top-0 z-50 mx-3 rounded-2xl bg-black/30 px-4 py-2 backdrop-blur-[8px] sm:py-2 lg:mx-0 lg:rounded-none lg:bg-transparent lg:px-[5.5%] lg:pb-0 lg:pt-2 lg:backdrop-blur-0"
      style={{ color: "var(--foreground)" }}
    >
      <div className="mx-auto flex min-h-[48px] max-w-[1536px] items-center justify-between gap-4 sm:min-h-[56px]">
        <Link href="/" onClick={handleLogoTap} className="group flex shrink-0 items-center gap-2" aria-label="Sami Dev home">
          <span className="whitespace-nowrap text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Sami Dev<span className="text-accent transition-opacity group-hover:opacity-70">.</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-9 lg:flex">
          {HOME_LINKS.map(({ name, path }) => (
            <Link key={path} href={path} className="group relative py-2 text-[15px] font-medium text-white/75 transition hover:text-white">
              {(path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`)) && <span className="absolute -left-5 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-accent" />}
              {name}
            </Link>
          ))}
        </nav>

        <Link
          href="/ai"
          aria-label="Open SamiAI"
          className="hidden min-h-[46px] items-center gap-2 rounded-full border border-accent/75 bg-accent/10 px-5 text-sm font-semibold text-white transition duration-200 hover:bg-accent hover:text-[#101010] hover:shadow-[0_0_22px_rgba(120,220,140,0.18)] lg:inline-flex"
        >
          <Sparkles size={16} className="text-accent transition-colors group-hover:text-[#101010]" />
          SamiAI
        </Link>

        <div className="flex items-center lg:hidden">
          <MobileNav />
        </div>
      </div>
    </header>
  );
};

export default Header;
