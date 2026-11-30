"use client";

import { usePathname, useRouter } from "next/navigation";
import { Menu } from "glisse";

import {
  HiHome,
  HiDocumentText,
  HiFolder,
  HiBriefcase,
  HiBookOpen,
  HiMail,
  HiSparkles,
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

  const items = links.map(({ name, path, icon: Icon }) => {
    const isActive = isActiveLink(pathname, path);

    return {
      label: (
        <span className="flex w-full items-center justify-between gap-5">
          <span>{name}</span>
          {isActive && (
            <span
              aria-label="Current page"
              className="ml-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xs font-semibold text-accent"
            >
              ✓
            </span>
          )}
        </span>
      ),
      icon: <Icon />,
      onSelect: () => {
        if (pathname !== path) router.push(path);
      },
    };
  });

  return (
    <div className="sami-mobile-menu flex items-center justify-center">
      <Menu
        aria-label="Open navigation menu"
        align="end"
        items={items}
      />
    </div>
  );
}
