"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Button } from "./ui/button";
import Nav from "./Nav";
import MobileNav from "./MobileNav";

const SITE_NAME = "Mohammad Sami Chowdhury";

const pageTitles = {
  "/": "Home",
  "/contact": "Contact",
  "/projects": "Projects",
  "/resume": "Resume",
  "/blog": "Blog",
  "/admin": "Admin Dashboard",
  "/admin/login": "Admin Login",
  "/admin/posts": "Manage Posts",
  "/admin/projects": "Manage Projects",
};

const getPageTitle = (pathname) => {
  if (pageTitles[pathname]) return pageTitles[pathname];

  const segments = pathname.split("/").filter(Boolean);
  const lastSegment = segments[segments.length - 1];

  if (!lastSegment) return "Home";

  const readableName = lastSegment
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  if (segments[0] === "blog") return `${readableName} | Blog`;
  if (segments[0] === "projects") return `${readableName} | Projects`;
  if (segments[0] === "admin") return readableName;

  return readableName;
};

const Header = () => {
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    document.title = `${getPageTitle(pathname)} | ${SITE_NAME}`;
  }, [pathname]);

  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      try {
        const response = await fetch("/api/auth/status", {
          method: "GET",
          cache: "no-store",
        });
        const data = await response.json();
        if (active) setIsAuthenticated(data.authenticated === true);
      } catch (error) {
        if (active) setIsAuthenticated(false);
      } finally {
        if (active) setAuthChecked(true);
      }
    };

    checkAuth();
    return () => {
      active = false;
    };
  }, [pathname]);

  return (
    <header
      className="border-b py-8 xl:py-4"
      style={{ color: "var(--foreground)", borderColor: "var(--border)" }}
    >
      <div className="container mx-auto flex items-center justify-between gap-3">
        <Link href="/">
          <h1 className="text-2xl font-semibold lg:text-4xl">
            Sami Dev<span className="text-accent">.</span>
          </h1>
        </Link>

        <div className="hidden items-center gap-5 xl:flex">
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
