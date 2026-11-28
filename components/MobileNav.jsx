"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { CiMenuFries } from "react-icons/ci";
import {
  HiHome,
  HiDocumentText,
  HiFolder,
  HiBriefcase,
  HiBookOpen,
  HiMail,
  HiSparkles,
} from "react-icons/hi";

import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { GlassButton, GlassNavbar, GlassPanel } from "@/components/sami-glass";

const links = [
  { name: "Home", path: "/", icon: HiHome },
  { name: "Resume", path: "/resume", icon: HiDocumentText },
  { name: "Projects", path: "/projects", icon: HiFolder },
  { name: "Services", path: "/services", icon: HiBriefcase },
  { name: "Blogs", path: "/blog", icon: HiBookOpen },
  { name: "Contact", path: "/contact", icon: HiMail },
  { name: "SamiAI", path: "/ai", icon: HiSparkles },
];

const isActiveLink = (pathname, path) => {
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
};

const MobileNav = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <GlassButton aria-label="Open navigation menu" className="flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--border)] p-2 text-accent transition-colors hover:bg-white/5">
          <CiMenuFries className="text-[28px]" />
        </GlassButton>
      </SheetTrigger>

      <SheetContent className="!bottom-auto !left-auto !right-0 !top-1/2 !h-[min(85dvh,720px)] !max-h-[85dvh] !w-[min(85vw,380px)] !max-w-[380px] !-translate-y-1/2 overflow-y-auto rounded-l-3xl rounded-r-none border border-r-0 border-[var(--border)] bg-[var(--page-bg)] px-5 pb-6 pt-16 text-[var(--foreground)] shadow-2xl">
        <GlassPanel as="div" optical={false} className="flex h-full flex-col gap-5 p-4">
        <div>
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="text-3xl font-semibold tracking-tight"
          >
            Sami Dev<span className="text-accent">.</span>
          </Link>

          <p className="mt-2 mb-4 text-sm opacity-60">Explore my portfolio</p>
        </div>

        <GlassNavbar as="nav" optical={false} className="flex flex-col !items-stretch gap-2 p-2" aria-label="Mobile navigation">
          {links.map(({ name, path, icon: Icon }) => {
            const active = isActiveLink(pathname, path);

            return (
              <Link
                key={path}
                href={path}
                onClick={() => setIsOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`group flex min-h-12 items-center gap-4 rounded-xl border px-4 py-3 font-medium transition-all duration-200 ${
                  active
                    ? "border-accent bg-accent text-black"
                    : "border-transparent hover:border-[var(--border)] hover:bg-white/5 hover:text-accent"
                }`}
              >
                <Icon
                  size={21}
                  className="shrink-0 transition-transform duration-200 group-hover:scale-110"
                />

                <span>{name}</span>

                {active && (
                  <span className="ml-auto size-2 rounded-full bg-black" />
                )}
              </Link>
            );
          })}
        </GlassNavbar>
        </GlassPanel>
      </SheetContent>
    </Sheet>
  );
};

export default MobileNav;
