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

export default function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();

  const items = links.map(({ name, path, icon: Icon }) => ({
    label: name,
    icon: <Icon />,
    onSelect: () => {
      if (pathname !== path) router.push(path);
    },
  }));

  return (
    <div className="flex items-center justify-center">
      <Menu
        aria-label="Open navigation menu"
        align="end"
        items={items}
      />
    </div>
  );
}
