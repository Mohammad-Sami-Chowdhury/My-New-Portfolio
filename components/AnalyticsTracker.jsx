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

    const controller = new AbortController();

    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        referrer: initialReferrer.current,
      }),
      keepalive: true,
      signal: controller.signal,
    }).catch(() => {});

    return () => controller.abort();
  }, [pathname]);

  return null;
}
