"use client";

import React from "react";
import { motion } from "framer-motion";
import CodeSnippets from "@/components/CodeSnippets";

export default function page() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: { delay: 1.5, duration: 0.4, ease: "easeIn" },
      }}
      className="min-h-[80vh] flex items-center justify-center py-12 xl:py-0"
    >
      <CodeSnippets />
    </motion.div>
  );
}
