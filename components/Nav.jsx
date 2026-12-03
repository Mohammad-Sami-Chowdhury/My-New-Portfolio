
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SegmentedControl } from "glisse";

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

const Nav = () => {
  const pathname = usePathname();
  const router = useRouter();

  const routeValue =
    links.find(({ path }) => isActiveLink(pathname, path))?.path ?? "/";

  const [activeLink, setActiveLink] = useState(routeValue);

  useEffect(() => {
    setActiveLink(routeValue);
  }, [routeValue]);

  const handleNavigation = (path) => {
    if (path === pathname) return;

    setActiveLink(path);
    router.push(path);
  };

  const items = links.map(({ name, path }) => ({
    value: path,
    label: name,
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
      <SegmentedControl
        aria-label="Main navigation"
        items={items}
        value={activeLink}
        onValueChange={handleNavigation}
        size="md"
        className="desktop-nav-segmented"
      />
    </nav>
  );
};

export default Nav;
