"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import PageTransition from "@/components/PageTransition";
import Footer from "@/components/Footer";
import AccentColorWidget from "@/components/AccentColorWidget";
import PushNotificationPrompt from "@/components/PushNotificationPrompt";
import { useIsDesktop } from "@/components/ResponsiveGlisse";

export default function SiteShell({ children }) {
  const pathname = usePathname();
  const isDesktop = useIsDesktop();
  const hideHeader = pathname === "/vcard" || pathname === "/vcard/";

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
