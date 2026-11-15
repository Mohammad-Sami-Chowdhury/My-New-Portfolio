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
    } finally { setLoggingOut(false); }
  };
  return (
    <header className="border-b py-8 xl:py-4" style={{ color: "var(--foreground)", borderColor: "var(--border)" }}>
      <div className="container mx-auto flex items-center justify-between gap-3">
        <Link href="/"><h1 className="text-2xl font-semibold lg:text-4xl">Sami Dev<span className="text-accent">.</span></h1></Link>
        <div className="hidden items-center gap-5 xl:flex">
          <Nav />
          <Link href="/ai"><Button>SamiAI</Button></Link>
          {authChecked && <Button variant="outline" onClick={handleAuthClick} disabled={loggingOut}>{loggingOut ? "Logging out..." : isAuthenticated ? "Logout" : "Login"}</Button>}
        </div>
        <div className="flex items-center gap-2 xl:hidden">
          <Link href="/ai"><Button size="sm">SamiAI</Button></Link>
          {authChecked && <Button variant="outline" size="sm" onClick={handleAuthClick} disabled={loggingOut}>{loggingOut ? "..." : isAuthenticated ? "Logout" : "Login"}</Button>}
          <MobileNav />
        </div>
      </div>
    </header>
  );
};
export default Header;
