"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";

const Photo = () => {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative aspect-square h-full w-full max-w-full">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{
          opacity: 1,
          transition: { delay: 0, duration: reduceMotion ? 0 : 0.4, ease: "easeIn" },
        }}
      >
        <motion.div
          className="absolute h-full w-full max-w-full mix-blend-lighten"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{
            opacity: 1,
            transition: { delay: 0, duration: reduceMotion ? 0 : 0.4, ease: "easeInOut" },
          }}
        >
          <Image
            src="/photo.png"
            priority
            quality={100}
            fill
            alt=""
            className="object-contain"
          />
        </motion.div>

        <motion.svg
          className="h-full w-full max-w-full"
          fill="transparent"
          viewBox="0 0 506 506"
          xmlns="http://www.w3.org/2000/svg"
        >
          <motion.circle
            cx="253"
            cy="253"
            r="250"
            stroke="var(--accent)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={
              reduceMotion
                ? { rotate: 0, strokeDasharray: "24 10 0 0" }
                : {
                    strokeDasharray: ["15 120 25 25", "16 25 92 72", "4 250 22 22"],
                    rotate: [120, 360],
                  }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 20, repeat: Infinity, repeatType: "reverse" }
            }
          />
        </motion.svg>
      </motion.div>
    </div>
  );
};

export default Photo;
