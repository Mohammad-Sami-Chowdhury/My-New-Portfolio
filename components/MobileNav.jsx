"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  HiHome,
  HiDocumentText,
  HiFolder,
  HiBriefcase,
  HiBookOpen,
  HiMail,
  HiSparkles,
  HiDotsVertical,
  HiX,
} from "react-icons/hi";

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

export default function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const navigate = (path) => {
    setOpen(false);
    if (pathname !== path) router.push(path);
  };

  return (
    <div className="sami-mobile-menu relative flex items-center justify-center">
      <button
        type="button"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-xl text-white transition-colors active:bg-white/10"
      >
        {open ? <HiX /> : <HiDotsVertical />}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            role="menu"
            aria-label="Main navigation"
            className="absolute right-0 top-[calc(100%+12px)] z-50 w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#111713] p-2 shadow-xl shadow-black/30"
          >
            {links.map(({ name, path, icon: Icon }) => {
              const active = isActiveLink(pathname, path);
              return (
                <button
                  key={path}
                  type="button"
                  role="menuitem"
                  onClick={() => navigate(path)}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${active ? "bg-[var(--accent)]/10 text-[var(--accent)]" : "text-zinc-200 hover:bg-white/[0.06]"}`}
                >
                  <Icon className="shrink-0 text-lg" />
                  <span className="flex-1">{name}</span>
                  {active && <span aria-label="Current page" className="text-xs">✓</span>}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
