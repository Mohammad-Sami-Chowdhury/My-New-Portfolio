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

const MobileNav = () => {
  const pathname = usePathname();
  const router = useRouter();

  const menuItems = links.map(({ name, path, icon: Icon }) => {
    const active = isActiveLink(pathname, path);

    return {
      label: (
        <span
          className={
            active
              ? "font-semibold text-accent"
              : "text-[var(--foreground)]"
          }
        >
          {name}
          {active && (
            <span className="ml-2 text-accent">•</span>
          )}
        </span>
      ),

      icon: (
        <Icon
          size={19}
          className={active ? "text-accent" : ""}
        />
      ),

      onSelect: () => router.push(path),
    };
  });

  return (
    <Menu
      aria-label="Mobile navigation"
      align="end"
      items={menuItems}
      className="mobile-glisse-menu"
    />
  );
};

export default MobileNav;
