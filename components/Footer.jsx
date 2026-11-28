
"use client";

import { useEffect, useState } from "react";
import { GlassPanel } from "@/components/sami-glass";

export default function Footer() {
  const [year, setYear] = useState(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="w-full" style={{ backgroundColor: "var(--page-bg)" }}>
      <GlassPanel as="div" optical={false} className="mx-auto max-w-7xl px-6 py-4">
        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          © {year ?? ""} Mohammad Sami. All rights reserved.
        </p>
      </GlassPanel>
    </footer>
  );
}
