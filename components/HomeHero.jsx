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
        <div className="grid min-h-[680px] items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:py-24">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="order-2 relative z-10 text-center lg:order-1 lg:text-left"
          >
            <div className="mb-8 inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-white/45">
              <span className="h-px w-7 bg-accent" />
              Portfolio · 2026
            </div>

            <p className="mb-3 text-sm font-medium tracking-[0.04em] text-white/55 sm:text-base">
              Hello, I’m
            </p>
            <h1 className="text-[clamp(2.8rem,7.2vw,6.2rem)] font-semibold leading-[0.98] tracking-[-0.065em] text-white">
              Mohammad
              <span className="mt-1 block text-accent">Sami<span className="text-white">.</span></span>
            </h1>

            <div className="mt-8 flex items-center justify-center gap-3 lg:justify-start">
              <span className="h-px w-8 bg-white/25" />
              <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-white/75 sm:text-base">
                Web developer
              </h2>
            </div>

            <p className="mx-auto mt-6 max-w-[470px] text-sm leading-8 text-white/55 sm:text-base lg:mx-0">
              I build thoughtful digital experiences with modern web technologies,
              bringing clean interfaces and dependable functionality together.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                href="/projects"
                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-accent px-6 text-sm font-semibold text-[#101010] transition duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-hover)]"
              >
                Explore my work <ArrowUpRight size={16} />
              </Link>
              <a
                href="/resume.pdf"
                download="Mohammad-Sami-CV.pdf"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-6 text-sm font-medium text-white/75 transition duration-200 hover:border-white/35 hover:text-white"
              >
                <Download size={15} /> Download CV
              </a>
            </div>

            <div className="mt-10 flex flex-col items-center gap-4 lg:items-start">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30">
                Find me elsewhere
              </span>
              <Social
                containerStyles="flex gap-3"
                iconStyles="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white/55 transition duration-200 hover:border-accent/50 hover:text-accent"
              />
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 mx-auto w-full max-w-[270px] sm:max-w-[350px] lg:order-2 lg:max-w-[460px]"
          >
            <div className="relative">
              <div className="absolute -inset-4 -z-10 border border-white/[0.07]" />
              <Photo />
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[10px] uppercase tracking-[0.16em] text-white/35">
                <span>Based in Bangladesh</span>
                <span>Available for projects</span>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="flex justify-center border-t border-white/[0.07] py-5 lg:justify-start">
          <a
            href="#work"
            className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30 transition hover:text-accent"
          >
            Scroll to explore <ArrowDown size={13} />
          </a>
        </div>
      </div>
    </section>
  );
}
