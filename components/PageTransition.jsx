"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useIsDesktop } from "@/components/ResponsiveGlisse";

export default function PageTransition({ children }) {
  const pathname = usePathname();
  const isDesktop = useIsDesktop();

  return (
    <div data-glisse-backdrop={isDesktop ? "" : undefined}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          transition: { delay: 0, duration: 0.4, ease: "easeIn" },
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
