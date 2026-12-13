"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";

const technologies = ["React", "Next.js", "Node.js", "MongoDB", "Tailwind CSS", "TypeScript"];

export default function HomeHero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="home-hero relative isolate overflow-hidden px-3 pb-8 pt-5 sm:px-6 sm:pt-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-30"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,.13) .8px, transparent .8px)",
          backgroundSize: "17px 17px",
          maskImage: "linear-gradient(to bottom, black, transparent 90%)",
        }}
      />

      <div className="container mx-auto max-w-[1440px]">
        <div className="relative isolate min-h-[720px] overflow-hidden border border-white/[0.08] bg-[#101010] sm:min-h-[760px] lg:min-h-[690px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background: "radial-gradient(ellipse at 57% 52%, rgba(163,217,119,.13), transparent 43%)",
            }}
          />

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[104px] z-0 select-none text-center sm:top-[120px] lg:top-[150px]"
          >
            <span className="block whitespace-nowrap text-[17vw] font-black uppercase leading-[.78] tracking-[-.085em] text-white/[.13] sm:text-[15vw] lg:text-[clamp(7rem,13vw,12rem)]">
              MOHAMMAD SAMI
            </span>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18, scale: .985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : .85, delay: .06, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute bottom-[88px] left-1/2 z-10 h-[66%] w-[min(86%,560px)] -translate-x-1/2 sm:bottom-[90px] sm:h-[74%] sm:w-[min(72%,620px)] lg:bottom-[72px] lg:h-[88%] lg:w-[47%]"
          >
            <Image
              src="/photo.png"
              alt="Portrait of Mohammad Sami"
              fill
              priority
              sizes="(max-width: 640px) 86vw, (max-width: 1024px) 72vw, 47vw"
              className="object-contain object-bottom mix-blend-lighten"
            />
          </motion.div>

          <div className="relative z-20 flex min-h-[720px] flex-col sm:min-h-[760px] lg:min-h-[690px]">
            <div className="flex items-center justify-between px-5 pt-6 sm:px-8 sm:pt-8">
              <span className="text-sm font-semibold tracking-tight text-white sm:text-base">
                Sami Dev<span className="text-accent">.</span>
              </span>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-[11px] font-medium text-white/85 transition hover:border-accent hover:text-accent sm:text-xs"
              >
                Get in touch <ArrowUpRight size={13} />
              </Link>
            </div>

            <div className="mt-auto grid items-end gap-6 px-5 pb-6 sm:px-8 sm:pb-8 lg:mb-[105px] lg:mt-0 lg:grid-cols-[minmax(290px,430px)_1fr] lg:items-center lg:px-10 lg:pb-0">
              <div className="relative z-30 max-w-[430px]">
                <div className="mb-4 flex items-center gap-3">
                  <span className="h-[2px] w-10 bg-accent" />
                  <span className="text-[10px] font-semibold uppercase tracking-[.22em] text-accent sm:text-xs">
                    Web developer
                  </span>
                </div>
                <h1 className="text-[clamp(2.25rem,5vw,4.3rem)] font-semibold leading-[.98] tracking-[-.06em] text-white">
                  Web <span className="text-accent">developer.</span>
                </h1>
                <p className="mt-5 max-w-[390px] text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
                  I build thoughtful digital experiences through modern web technologies.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/projects"
                    className="inline-flex min-h-12 items-center gap-3 rounded-full bg-accent px-5 text-xs font-semibold text-[#101010] transition hover:-translate-y-0.5 hover:brightness-105 sm:px-6 sm:text-sm"
                  >
                    Explore my work <ArrowUpRight size={15} />
                  </Link>
                  <a
                    href="/resume.pdf"
                    download="Mohammad-Sami-CV.pdf"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-5 text-xs font-medium text-white/85 transition hover:border-white/50 hover:text-white sm:px-6 sm:text-sm"
                  >
                    <Download size={14} /> Download CV
                  </a>
                </div>
              </div>
              <div className="hidden justify-end self-end pb-8 lg:flex">
                <span className="font-serif text-2xl italic text-accent/80">Mohammad Sami</span>
              </div>
            </div>

            <div className="mt-auto flex gap-2 overflow-x-auto border-t border-white/[0.10] bg-black/25 px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-3 sm:px-7 sm:py-4">
              {technologies.map((technology) => (
                <span
                  key={technology}
                  className="shrink-0 rounded-full border border-white/[0.12] bg-white/[0.035] px-4 py-2.5 text-[10px] font-medium text-white/75 sm:px-5 sm:text-xs"
                >
                  {technology}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-center pt-5">
          <a href="#work" className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-white/35 transition hover:text-accent">
            Scroll to explore <ArrowDown size={13} />
          </a>
        </div>
      </div>
    </section>
  );
}
