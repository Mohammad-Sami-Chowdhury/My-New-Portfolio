"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useIsDesktop } from "@/components/ResponsiveGlisse";

export default function PageTransition({ children }) {
  const pathname = usePathname();
  const isDesktop = useIsDesktop();

  return (
    <motion.div
      key={pathname}
      data-glisse-backdrop={isDesktop ? "" : undefined}
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: { delay: 0, duration: 0.4, ease: "easeIn" },
      }}
    >
      {children}
    </motion.div>
  );
}
