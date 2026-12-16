"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/posts", label: "Posts" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/advertisements", label: "Advertisements" },
];

export default function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin navigation"
      className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 sm:px-6 lg:px-10"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto">
        <span className="mr-2 shrink-0 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
          Control room
        </span>
        {links.map((link) => {
          const active =
            link.href === "/admin"
              ? pathname === "/admin"
              : pathname === link.href || pathname?.startsWith(link.href + "/");

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={
                "shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition " +
                (active
                  ? "bg-[var(--accent)] text-[#07110c]"
                  : "text-[var(--muted)] hover:bg-white/5 hover:text-[var(--foreground)]")
              }
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
