"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TabBar } from "glisse";

export const links = [
  { name: "Home", path: "/" },
  { name: "Resume", path: "/resume" },
  { name: "Projects", path: "/projects" },
  { name: "Services", path: "/services" },
  { name: "Blogs", path: "/blog" },
  { name: "Contact", path: "/contact" },
];

export const isActiveLink = (pathname, path) => {
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
};

export default function Nav() {
  const pathname = usePathname();

  const activeLink =
    pathname === "/ai"
      ? null
      : (links.find(({ path }) => isActiveLink(pathname, path))?.path ?? null);

  const items = links.map(({ name, path }) => ({
    value: path,
    label: name,
    href: path,
  }));

  return (
    <nav
      aria-label="Main navigation"
      className="rounded-full border border-[var(--border)] p-1"
      style={{
        borderColor: "color-mix(in srgb, var(--border) 78%, transparent)",
        backdropFilter: "blur(24px) saturate(180%)",
        WebkitBackdropFilter: "blur(24px) saturate(180%)",
        boxShadow:
          "0 8px 32px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.12)",
      }}
    >
      <TabBar
        items={items}
        value={activeLink}
        link={Link}
        className="desktop-nav-tabbar"
      />
    </nav>
  );
}
