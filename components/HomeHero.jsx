"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowDownToLine, ArrowUpRight } from "lucide-react";
import {
  FaReact,
} from "react-icons/fa";
import {
  SiNextdotjs,
  SiNodedotjs,
  SiMongodb,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";

const technologies = [
  { name: "React", Icon: FaReact },
  { name: "Next.js", Icon: SiNextdotjs },
  { name: "Node.js", Icon: SiNodedotjs },
  { name: "MongoDB", Icon: SiMongodb },
  { name: "Tailwind CSS", Icon: SiTailwindcss },
  { name: "TypeScript", Icon: SiTypescript },
];

export default function HomeHero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="home-hero relative isolate min-h-[850px] overflow-hidden bg-[#101010] text-white lg:min-h-[864px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 38% 52% at 57% 55%, rgba(163,217,119,.16), transparent 74%), radial-gradient(ellipse 75% 55% at 50% 100%, rgba(163,217,119,.055), transparent 72%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[.12]"
        style={{
          backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=%270 0 180 180%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%27.9%27 numOctaves=%274%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27 opacity=%27.16%27/%3E%3C/svg%3E')",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[190px] z-0 overflow-hidden text-center"
      >
        <motion.span
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="block whitespace-nowrap text-[16.1vw] font-black uppercase leading-[.78] tracking-[-.085em] text-[#d7d9d2]/[.25] sm:text-[15.5vw] lg:text-[clamp(8rem,14.3vw,14rem)]"
        >
          MOHAMMAD SAMI
        </motion.span>
      </div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 18, scale: .985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : .9, delay: .08, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute bottom-[92px] left-1/2 z-10 h-[70%] w-[min(94%,760px)] -translate-x-1/2 sm:bottom-[84px] sm:h-[78%] sm:w-[min(78%,820px)] lg:bottom-[70px] lg:h-[84%] lg:w-[47%]"
      >
        <Image
          src="/photo.png"
          alt="Mohammad Sami"
          fill
          priority
          sizes="(max-width: 640px) 94vw, (max-width: 1024px) 78vw, 47vw"
          className="object-contain object-bottom"
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-110px] top-[470px] z-[1] hidden h-[520px] w-[520px] rounded-full border border-[#A3D977]/20 lg:block"
      />

      <div className="relative z-20 mx-auto min-h-[850px] max-w-[1536px] lg:min-h-[864px]">
        <div className="absolute left-[5.5%] top-[420px] z-30 w-[min(390px,34%)] sm:top-[445px] lg:top-[420px]">
          <span className="mb-4 block h-[3px] w-[68px] bg-accent" />
          <h1 className="text-[clamp(2.35rem,4.1vw,3.55rem)] font-bold leading-[1.06] tracking-[-.055em] text-white">
            Web <span className="text-accent">developer.</span>
          </h1>
          <p className="mt-5 max-w-[390px] text-[clamp(.95rem,1.5vw,1.2rem)] leading-[1.55] text-white/55">
            I build thoughtful digital experiences through modern web technologies.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/projects"
              className="inline-flex min-h-[50px] items-center gap-3 rounded-full bg-accent px-6 text-sm font-semibold text-[#101010] shadow-[0_8px_34px_rgba(163,217,119,.16)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105"
            >
              Explore my work <ArrowUpRight size={18} />
            </Link>
            <a
              href="/resume.pdf"
              download="Mohammad-Sami-CV.pdf"
              className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-white/35 px-5 text-sm font-medium text-white/85 transition hover:border-accent hover:text-accent"
            >
              Download CV <ArrowDownToLine size={16} />
            </a>
          </div>
        </div>

        <div className="absolute right-[5.3%] top-[590px] z-30 hidden lg:block">
          <Link
            href="/projects"
            className="inline-flex min-h-[61px] min-w-[218px] items-center justify-center gap-3 rounded-[18px] bg-accent px-7 text-sm font-semibold text-[#101010] shadow-[0_10px_42px_rgba(163,217,119,.23)] transition duration-200 hover:-translate-y-1 hover:brightness-105"
          >
            Explore my work <ArrowUpRight size={20} />
          </Link>
        </div>

        <div className="absolute bottom-[34px] left-1/2 z-40 flex w-[min(76%,1170px)] -translate-x-1/2 items-center justify-between overflow-x-auto rounded-full border border-white/[.17] bg-[#141414]/75 px-5 py-3 backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:bottom-[40px] sm:px-7 sm:py-4">
          {technologies.map(({ name, Icon }, index) => (
            <div key={name} className="flex shrink-0 items-center gap-4 sm:gap-6">
              <div className="flex items-center gap-3 whitespace-nowrap">
                <Icon
                  aria-hidden="true"
                  className={name === "Next.js" ? "text-white" : "text-accent"}
                  size={name === "Tailwind CSS" ? 30 : 25}
                />
                <span className="text-xs font-medium text-white/90 sm:text-sm">{name}</span>
              </div>
              {index < technologies.length - 1 && (
                <span className="h-8 w-px bg-white/25" />
              )}
            </div>
          ))}
        </div>

        <a
          href="#work"
          className="absolute bottom-4 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-2 text-[10px] uppercase tracking-[.2em] text-white/35 transition hover:text-accent 2xl:flex"
        >
          Scroll to explore <ArrowDown size={13} />
        </a>
      </div>
    </section>
  );
}
