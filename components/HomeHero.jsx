"use client";

import Photo from "@/components/Photo";
import Social from "@/components/Social";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";

export default function HomeHero() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="home-hero relative">
      <div className="container mx-auto">
        <div className="grid min-h-[650px] items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8 lg:py-24">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 relative z-10 text-center lg:order-1 lg:text-left"
          >
            <div className="mb-7 inline-flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-white/45">
              <span className="h-px w-8 bg-accent" />
              Web developer
            </div>
            <h1 className="max-w-3xl text-[clamp(2.7rem,7vw,5.8rem)] font-semibold leading-[1.04] tracking-[-0.055em] text-white">
              I build thoughtful
              <span className="block text-accent">experiences for</span>
              the web.
            </h1>
            <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-white/55 sm:text-base lg:mx-0">
              I enjoy turning ideas into useful, reliable web experiences — bringing
              interfaces, application logic and data together with care.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Link href="/projects" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-[#07110b] transition duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-hover)]">
                Explore my work <ArrowUpRight size={16} />
              </Link>
              <a href="/resume.pdf" download="Mohammad-Sami-CV.pdf" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-6 text-sm font-medium text-white/75 transition duration-200 hover:border-accent/50 hover:text-white">
                <Download size={16} /> Download CV
              </a>
            </div>
            <div className="mt-10 flex flex-col items-center gap-5 lg:items-start">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30">Find me elsewhere</span>
              <Social containerStyles="flex gap-3" iconStyles="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white/55 transition duration-200 hover:border-accent/50 hover:bg-accent/10 hover:text-accent" />
            </div>
          </motion.div>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 mx-auto w-full max-w-[300px] sm:max-w-[390px] lg:order-2 lg:max-w-[480px]"
          >
            <div className="relative">
              <div className="pointer-events-none absolute inset-[12%] rounded-full border border-accent/10" />
              <Photo />
              <div className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-[#101612]/90 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-white/55 shadow-xl backdrop-blur-xl sm:bottom-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Building for the web
              </div>
            </div>
          </motion.div>
        </div>
        <div className="flex justify-center border-t border-white/[0.07] py-5 lg:justify-start">
          <a href="#work" className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30 transition hover:text-accent">
            Scroll to explore <ArrowDown size={13} />
          </a>
        </div>
      </div>
    </section>
  );
}
