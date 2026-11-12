
"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

import { Button } from "./ui/button";
import Nav from "./Nav";
import MobileNav from "./MobileNav";

const Header = () => {
  const router = useRouter();
  const pathname = usePathname();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Check admin login status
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

    checkAuth();

    return () => {
      active = false;
    };
  }, [pathname]);

  // Handle Login / Logout
  const handleAuthClick = async () => {
    if (!isAuthenticated) {
      router.push("/admin/login");
      return;
    }

    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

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
    <header className="py-8 xl:py-4 text-white border-[#19302C] border-b-[1px]">
      <div className="container mx-auto flex justify-between items-center">

        {/* Logo */}
        <Link href="/">
          <h1 className="lg:text-4xl text-2xl font-semibold">
            Sami Dev<span className="text-accent">.</span>
          </h1>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden xl:flex items-center gap-8">
          <Nav />
          <Link href="/ai">
            <Button>SamiAI</Button>
          </Link>

          {authChecked && (
            <Button
              variant="outline"
              onClick={handleAuthClick}
              disabled={loggingOut}
            >
              {loggingOut
                ? "Logging out..."
                : isAuthenticated
                  ? "Logout"
                  : "Login"}
            </Button>
          )}
        </div>

        {/* Mobile Navigation */}
        <div className="xl:hidden flex items-center gap-3">
          <Link href="/ai">
            <Button size="sm">
              SamiAI
            </Button>
          </Link>

          {authChecked && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleAuthClick}
              disabled={loggingOut}
            >
              {loggingOut
                ? "..."
                : isAuthenticated
                  ? "Logout"
                  : "Login"}
            </Button>
          )}

          <MobileNav />
        </div>

      </div>
    </header>
  );
};

export default Header;
