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

  const items = links.map(({ name, path, icon: Icon }) => {
    const active = isActiveLink(pathname, path);

    return {
      icon: <Icon />,
      label: (
        <span
          className={`sami-mobile-menu-label flex w-full items-center justify-between gap-3 ${active ? "sami-mobile-menu-active" : ""}`}
        >
          <span>{name}</span>
        </span>
      ),
      onSelect: () => {
        if (pathname !== path) router.push(path);
      },
    };
  });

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
