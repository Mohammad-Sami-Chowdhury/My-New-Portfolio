"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const technologies = [
  "React",
  "Next.js",
  "JavaScript",
  "Node.js",
  "MongoDB",
  "Tailwind CSS",
];

export default function HomeHero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="home-hero relative px-3 pb-8 pt-4 sm:px-6 sm:pt-6">
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-40"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      <div className="container mx-auto max-w-[1440px]">
        <div className="relative isolate min-h-[690px] overflow-hidden border border-white/[0.08] bg-[#0b0b0b] sm:min-h-[720px] lg:min-h-[690px]">
          <div
            className="pointer-events-none absolute inset-0 -z-10"
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse at 54% 43%, rgba(163,217,119,0.10), transparent 48%)",
            }}
          />

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-[78px] z-0 select-none text-center"
            aria-hidden="true"
          >
            <h1 className="text-[18vw] font-black uppercase leading-[0.78] tracking-[-0.085em] text-white/[0.105] sm:whitespace-nowrap sm:text-[clamp(4.2rem,13.2vw,12rem)]">
              <span className="block sm:inline">MOHAMMAD</span><span className="block sm:ml-[0.22em] sm:inline">SAMI</span>
            </h1>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute bottom-[112px] left-1/2 z-10 h-[76%] w-[min(78%,590px)] -translate-x-1/2 sm:bottom-[100px] sm:h-[82%] lg:bottom-[74px] lg:h-[88%] lg:w-[48%]"
          >
            <Image
              src="/photo.png"
              alt="Portrait of Mohammad Sami"
              fill
              priority
              sizes="(max-width: 640px) 78vw, (max-width: 1024px) 65vw, 48vw"
              className="object-contain object-bottom mix-blend-lighten"
            />
          </motion.div>

          <div className="relative z-20 flex min-h-[690px] flex-col sm:min-h-[720px] lg:min-h-[690px]">
            <div className="flex items-center justify-between px-5 pt-6 sm:px-8 sm:pt-8">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75 sm:text-sm">
                Sami Dev<span className="text-accent">.</span>
              </div>
              <div className="hidden items-center gap-6 text-[11px] text-white/50 sm:flex">
                <Link href="/projects" className="transition hover:text-white">Projects</Link>
                <Link href="/services" className="transition hover:text-white">Services</Link>
                <Link href="/resume" className="transition hover:text-white">Resume</Link>
                <Link href="/contact" className="transition hover:text-white">Contact</Link>
              </div>
              <Link
                href="/contact"
                className="rounded-full border border-white/20 px-4 py-2 text-[10px] font-medium text-white/80 transition hover:border-accent hover:text-accent sm:text-xs"
              >
                Get in touch <ArrowUpRight className="ml-1 inline" size={12} />
              </Link>
            </div>

            <div className="mt-auto grid items-end gap-7 px-5 pb-5 pt-0 sm:grid-cols-[1fr_auto] sm:px-8 sm:pb-7 lg:grid-cols-[1fr_auto] lg:gap-10">
              <div className="max-w-[340px]">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-accent sm:text-[11px]">
                  Web developer
                </p>
                <h2 className="text-xl font-medium leading-snug tracking-[-0.025em] text-white sm:text-2xl">
                  I build thoughtful digital experiences with modern web technologies.
                </h2>
                <p className="mt-3 max-w-[320px] text-xs leading-6 text-white/50 sm:text-sm">
                  Turning ideas into clean, useful and reliable experiences for the web.
                </p>
              </div>

              <Link
                href="/projects"
                className="inline-flex min-h-12 w-fit items-center justify-center gap-3 rounded-full bg-[#f1f0e9] px-6 text-xs font-semibold text-[#111] shadow-[0_8px_35px_rgba(163,217,119,0.12)] transition duration-200 hover:-translate-y-0.5 hover:bg-accent sm:min-w-[150px] sm:text-sm"
              >
                Explore my work <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="flex gap-2 overflow-x-auto border-t border-white/[0.08] px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-3 sm:px-6 sm:py-4">
              {technologies.map((technology) => (
                <span
                  key={technology}
                  className="shrink-0 rounded-full border border-white/[0.10] bg-white/[0.035] px-4 py-2 text-[10px] text-white/65 sm:px-5 sm:text-xs"
                >
                  {technology}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
