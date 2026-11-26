"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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

  return (
    <nav
      aria-label="Main navigation"
      className="flex items-center gap-1 rounded-full border border-[var(--border)] p-1"
    >
      {links.map(({ name, path }) => {
        const active = isActiveLink(pathname, path);

        return (
          <Link
            key={path}
            href={path}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3 py-2 text-sm font-medium transition-colors 2xl:px-4 ${
              active
                ? "bg-accent text-black"
                : "hover:bg-white/5 hover:text-accent"
            }`}
          >
            {name}
          </Link>
        );
      })}
    </nav>
  );
};

export default Nav;
