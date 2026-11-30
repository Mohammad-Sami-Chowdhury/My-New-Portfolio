"use client";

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
} from "react-icons/hi";
import { ResponsiveMenu } from "./ResponsiveGlisse";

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

  const items = links.map(({ name, path, icon: Icon }) => ({
    icon: <Icon />,
    label: (
      <span className="flex w-full items-center justify-between gap-3">
        <span>{name}</span>
        {isActiveLink(pathname, path) && (
          <span aria-label="Current page" className="font-semibold text-[var(--accent)]">
            ✓
          </span>
        )}
      </span>
    ),
    onSelect: () => {
      if (pathname !== path) router.push(path);
    },
  }));

  return (
    <div className="sami-mobile-menu relative flex items-center justify-center">
      <ResponsiveMenu
        aria-label="Main navigation"
        icon={<HiDotsVertical />}
        items={items}
        align="end"
      />
    </div>
  );
}
