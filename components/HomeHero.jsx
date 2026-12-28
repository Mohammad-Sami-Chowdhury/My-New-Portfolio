"use client";

import { useCallback, useRef } from "react";
import Photo from "@/components/Photo";
import Social from "@/components/Social";
import { Button } from "@/components/ui/button";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import { ArrowDown, ArrowUpRight, Download, Sparkles } from "lucide-react";
import { TypeAnimation } from "react-type-animation";

export default function HomeHero() {
  const reduceMotion = useReducedMotion();
  const stageRef = useRef(null);
  const rotateX = useSpring(0, { stiffness: 120, damping: 18, mass: 0.5 });
  const rotateY = useSpring(0, { stiffness: 120, damping: 18, mass: 0.5 });

  const handlePointerMove = useCallback((event) => {
    if (reduceMotion || !stageRef.current || event.pointerType !== "mouse") return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(x * 12);
    rotateX.set(y * -10);
  }, [reduceMotion, rotateX, rotateY]);

  const resetTilt = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = "/resume.pdf";
    link.download = "resume.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section className="home-hero relative isolate w-full overflow-hidden">
      <div className="home-hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="home-hero-glow home-hero-glow-one pointer-events-none" aria-hidden="true" />
      <div className="home-hero-glow home-hero-glow-two pointer-events-none" aria-hidden="true" />
      <div className="container relative z-10 mx-auto">
        <div className="grid min-h-[690px] items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.04fr_.96fr] lg:gap-8 lg:py-24">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 order-2 max-w-2xl text-center lg:order-1 lg:text-left"
          >
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/25 bg-[var(--accent)]/[0.06] px-4 py-2 text-[11px] font-semibold uppercase tracking-[.22em] text-[var(--accent)]">
              <span className="home-status-dot" />
              Available for select projects
            </div>
            <p className="mb-4 text-sm font-medium tracking-[.16em] text-zinc-400 sm:text-base">
              MERN-Stack Developer <span className="mx-2 text-[var(--accent)]">/</span>
              <span className="text-zinc-500">
                {reduceMotion ? "Full-stack builder" : (
                  <TypeAnimation sequence={["Full-stack builder", 2600, "App developer", 2600, "Creative problem-solver", 2600]} wrapper="span" cursor repeat={Infinity} />
                )}
              </span>
            </p>
            <h1 className="mb-7 text-5xl font-semibold leading-[1.02] tracking-[-.065em] text-white sm:text-6xl xl:text-[5.6rem]">
              Building digital
              <span className="home-hero-title-accent block">experiences</span>
              that feel different.
            </h1>
            <p className="mx-auto mb-9 max-w-[560px] text-sm leading-7 text-zinc-400 sm:text-base lg:mx-0">
              I&apos;m Mohammad Sami, a full-stack developer focused on building thoughtful web applications, dependable backend systems, and polished digital experiences.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
              <Button onClick={handleDownload} size="lg" className="home-primary-action flex items-center gap-2 rounded-full px-6">
                Download CV <Download size={16} />
              </Button>
              <a href="/projects" className="home-secondary-action inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white">
                Explore my work <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="mt-9 flex justify-center lg:justify-start">
              <Social
                containerStyles="flex gap-3"
                iconStyles="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.035] text-zinc-300 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:text-[var(--accent)]"
              />
            </div>
          </motion.div>

          <motion.div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={resetTilt}
            className="home-portrait-stage relative order-1 mx-auto flex w-full max-w-[520px] items-center justify-center lg:order-2"
            initial={reduceMotion ? false : { opacity: 0, scale: .94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 1, delay: .12, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div className="home-portrait-shell relative w-full" style={{ rotateX, rotateY, transformPerspective: 1100 }}>
              <div className="home-orbit home-orbit-one" aria-hidden="true" />
              <div className="home-orbit home-orbit-two" aria-hidden="true" />
              <div className="home-orbit-node home-orbit-node-one" aria-hidden="true" />
              <div className="home-orbit-node home-orbit-node-two" aria-hidden="true" />
              <div className="home-portrait-backdrop" aria-hidden="true" />
              <div className="home-portrait-image">
                <Photo />
              </div>
              <div className="home-float-chip home-float-chip-top">
                <Sparkles size={14} className="text-[var(--accent)]" />
                <span>Creative development</span>
              </div>
              <div className="home-float-chip home-float-chip-bottom">
                <span className="home-status-dot" />
                <span>Building with purpose</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
        <a href="#home-services" className="home-scroll-cue mx-auto mb-8 hidden w-fit items-center gap-3 text-[10px] uppercase tracking-[.24em] text-zinc-500 lg:flex">
          Scroll to explore <ArrowDown size={14} className="text-[var(--accent)]" />
        </a>
      </div>
    </section>
  );
}
