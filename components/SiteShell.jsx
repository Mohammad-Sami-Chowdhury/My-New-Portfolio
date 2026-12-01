"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import PageTransition from "@/components/PageTransition";
import Footer from "@/components/Footer";
import AccentColorWidget from "@/components/AccentColorWidget";
import PushNotificationPrompt from "@/components/PushNotificationPrompt";
import { useIsDesktop } from "@/components/ResponsiveGlisse";

const SITE_NAME = "Mohammad Sami Chowdhury";

const PAGE_TITLES = {
  "/": "Home",
  "/resume": "Resume",
  "/projects": "Projects",
  "/services": "Services",
  "/snippets": "Code Snippets",
  "/contact": "Contact",
  "/vcard": "Digital Business Card",
  "/admin": "Admin Dashboard",
  "/admin/projects": "Manage Projects",
  "/admin/blog": "Manage Blog",
  "/admin/reviews": "Manage Reviews",
};

export default function SiteShell({ children }) {
  const pathname = usePathname();
  const isDesktop = useIsDesktop();
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  const hideHeader = normalizedPath === "/vcard";

  // Keep titles for client-rendered routes without route-level metadata.
  // Blog, SamiAI, and the hidden admin login provide their own metadata.
  useEffect(() => {
    if (
      normalizedPath === "/ai" ||
      normalizedPath === "/sami-control-room-7x9k" ||
      normalizedPath === "/blog" ||
      normalizedPath.startsWith("/blog/")
    ) {
      return;
    }

    const lastSegment = normalizedPath.split("/").filter(Boolean).pop() || "Home";
    const readableTitle =
      PAGE_TITLES[normalizedPath] ||
      lastSegment.replace(/[-_]/g, " ").replace(/\b\w/g, (character) =>
        character.toUpperCase()
      );

    document.title = `${readableTitle} | ${SITE_NAME}`;
  }, [pathname]);

  return (
    <>
      <div className={`sami-site-shell ${hideHeader ? "sami-site-shell-no-header" : ""}`}>
        <div
          className="sami-site-backdrop"
          data-glisse-backdrop={isDesktop ? "" : undefined}
        >
          <PageTransition>{children}</PageTransition>
          <Footer />
        </div>
        {!hideHeader && <Header />}
      </div>

      <AccentColorWidget />
      <PushNotificationPrompt />
    </>
  );
}
