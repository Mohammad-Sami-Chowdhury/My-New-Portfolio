"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const STORAGE_PREFIX = "portfolio-ad-dismissed:";

export default function AdvertisementPopup() {
  const pathname = usePathname();
  const [queue, setQueue] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (pathname?.startsWith("/admin") || pathname === "/sami-control-room-7x9k") {
      setReady(false);
      return;
    }

    let cancelled = false;

    async function loadAdvertisements() {
      try {
        const response = await fetch("/api/advertisements", {
          cache: "no-store",
        });
        const result = await response.json();

        if (!response.ok || !result.success || cancelled) return;

        const available = (result.advertisements || []).filter((ad) => {
          try {
            return !localStorage.getItem(
              STORAGE_PREFIX + ad.id + ":" + new Date(ad.updatedAt).getTime()
            );
          } catch {
            return true;
          }
        });

        if (!cancelled) setQueue(available);
      } catch (error) {
        console.error("Advertisement loading failed:", error);
      } finally {
        if (!cancelled) setReady(true);
      }
    }

    loadAdvertisements();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const dismissCurrent = useCallback(() => {
    const current = queue[0];
    if (!current) return;

    try {
      const key =
        STORAGE_PREFIX +
        current.id +
        ":" +
        new Date(current.updatedAt).getTime();
      localStorage.setItem(key, "1");
    } catch {
      // The popup can still be dismissed when storage is unavailable.
    }

    setQueue((items) => items.slice(1));
  }, [queue]);

  useEffect(() => {
    if (!queue.length) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") dismissCurrent();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [queue, dismissCurrent]);

  if (!ready || !queue.length || pathname?.startsWith("/admin")) return null;

  const current = queue[0];

  return (
    <AnimatePresence>
      <motion.div
        key={current.id}
        className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        role="presentation"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Website announcement"
          className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-[#101713] shadow-[0_30px_100px_rgba(0,0,0,0.55)]"
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <button
            type="button"
            onClick={dismissCurrent}
            aria-label="Close advertisement"
            className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-black/55 text-2xl leading-none text-white shadow-lg backdrop-blur transition hover:rotate-90 hover:bg-black/80 focus:outline-none focus:ring-2 focus:ring-white/70"
          >
            <span aria-hidden="true">×</span>
          </button>
          <img
            src={current.imageUrl}
            alt="Website announcement"
            className="block max-h-[82vh] w-full object-contain"
            fetchPriority="high"
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
