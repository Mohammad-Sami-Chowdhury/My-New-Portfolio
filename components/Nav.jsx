"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ResponsiveTabBar as TabBar } from "@/components/ResponsiveGlisse";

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
  const activePath = links.find(({ path }) => isActiveLink(pathname, path))?.path || "/";

  return (
    <nav aria-label="Main navigation" className="sami-nav-wrapper min-w-0">
      <TabBar
        aria-label="Main navigation"
        items={links.map(({ name, path }) => ({
          value: path,
          label: name,
          href: path,
        }))}
        value={activePath}
        link={Link}
        className="sami-desktop-tabbar"
      />
    </nav>
  );
}
