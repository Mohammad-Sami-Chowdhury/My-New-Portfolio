"use client";

import React from "react";
import { motion } from "framer-motion";
import CodeSnippets from "@/components/CodeSnippets";

export default function Page() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: { delay: 1.5, duration: 0.4, ease: "easeIn" },
      }}
      className="min-h-screen flex items-center justify-center 
                 px-2 sm:px-4 md:px-6 lg:px-8 xl:px-10 
                 py-4 sm:py-10 md:py-12 lg:py-16"
    >
      <div className="w-full max-w-7xl">
        <CodeSnippets />
      </div>
    </motion.div>
  );
}
