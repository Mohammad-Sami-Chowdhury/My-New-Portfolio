"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Button } from "./ui/button";
import Nav from "./Nav";
import MobileNav from "./MobileNav";

const SITE_NAME = "Mohammad Sami Chowdhury";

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
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  // Blog pages use their own Next.js metadata, including dynamic post titles.
  useEffect(() => {
    if (pathname === "/blog" || pathname.startsWith("/blog/")) return;

    document.title = `${getReadableTitle(pathname)} | ${SITE_NAME}`;
  }, [pathname]);

  // Recheck authentication after navigation so the persistent header reflects
  // login and logout changes without requiring a full page reload.
  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      try {
        const response = await fetch("/api/auth/status", {
          method: "GET",
          cache: "no-store",
        });
        const data = await response.json();

        if (active) {
          setIsAuthenticated(data.authenticated === true);
        }
      } catch (error) {
        if (active) {
          setIsAuthenticated(false);
        }
      } finally {
        if (active) {
          setAuthChecked(true);
        }
      }
    };

    setAuthChecked(false);
    checkAuth();

    return () => {
      active = false;
    };
  }, [pathname]);

  return (
    <header
      className="border-b py-4 sm:py-5 xl:py-4"
      style={{ color: "var(--foreground)", borderColor: "var(--border)", backgroundColor: "var(--page-bg)" }}
    >
      <div className="container mx-auto flex min-w-0 items-center justify-between gap-2">
        <Link href="/">
          <h1 className="whitespace-nowrap text-xl font-semibold sm:text-2xl lg:text-4xl">
            Sami Dev<span className="text-accent">.</span>
          </h1>
        </Link>

        <div className="hidden min-w-0 items-center gap-3 2xl:gap-5 xl:flex">
          <Nav />
          {authChecked &&
            (isAuthenticated ? (
              <Button asChild variant="outline">
                <Link href="/admin">Admin</Link>
              </Button>
            ) : (
              <Button asChild variant="outline">
                <Link href="/admin/login">Login</Link>
              </Button>
            ))}
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          {authChecked &&
            (isAuthenticated ? (
              <Button asChild variant="outline" size="sm">
                <Link href="/admin">Admin</Link>
              </Button>
            ) : (
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/login">Login</Link>
              </Button>
            ))}
          <MobileNav />
        </div>
      </div>
    </header>
  );
};

export default Header;
