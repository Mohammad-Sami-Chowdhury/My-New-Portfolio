"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const initialReferrer = useRef("");

  useEffect(() => {
    if (typeof document === "undefined") return;

    if (!initialReferrer.current) {
      initialReferrer.current = document.referrer || "";
    }

    if (
      !pathname ||
      pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname === "/sami-control-room-7x9k"
    ) {
      return;
    }

    // Let the request finish when the user navigates to another route.
    // Aborting it in the effect cleanup can drop page views during fast navigation.
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        referrer: initialReferrer.current,
      }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
