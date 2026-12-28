"use client";

import { useCallback, useRef } from "react";
import Photo from "@/components/Photo";
import Social from "@/components/Social";
import { Button } from "@/components/ui/button";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Download } from "lucide-react";

export default function HomeHero() {
  const reduceMotion = useReducedMotion();
  const stageRef = useRef(null);
  const rotateX = useSpring(0, { stiffness: 90, damping: 22 });
  const rotateY = useSpring(0, { stiffness: 90, damping: 22 });

  const handlePointerMove = useCallback((event) => {
    if (reduceMotion || !stageRef.current || event.pointerType !== "mouse") return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(x * 5);
    rotateX.set(y * -4);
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
    <section className="apple-hero relative isolate w-full overflow-hidden">
      <div className="container relative z-10 mx-auto">
        <div className="apple-hero-topline">
          <span>Independent developer</span>
          <span className="apple-hero-location"><i /> Dhaka, Bangladesh</span>
        </div>

        <div className="apple-hero-layout">
          <motion.div
            className="apple-hero-copy"
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="apple-eyebrow">MERN STACK DEVELOPER <span>—</span> DIGITAL CRAFT</p>
            <h1>
              Thoughtful code.
              <span>Remarkable</span>
              <span>experiences.</span>
            </h1>
            <p className="apple-hero-description">
              I&apos;m Mohammad Sami. I design and build considered digital products, bringing together clean interfaces, reliable engineering, and attention to detail.
            </p>
            <div className="apple-hero-actions">
              <Button onClick={handleDownload} size="lg" className="apple-button-primary">
                Download CV <Download size={15} />
              </Button>
              <a href="/projects" className="apple-text-link">
                Explore selected work <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="apple-hero-social">
              <Social
                containerStyles="flex items-center gap-2"
                iconStyles="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)]"
              />
            </div>
          </motion.div>

          <motion.div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={resetTilt}
            className="apple-hero-visual"
            initial={reduceMotion ? false : { opacity: 0, scale: .97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 1, delay: .12, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div className="apple-portrait-frame" style={{ rotateX, rotateY, transformPerspective: 1200 }}>
              <div className="apple-portrait-topline">
                <span>SELECTED INTRODUCTION</span>
                <span>01 / 04</span>
              </div>
              <div className="apple-portrait-image"><Photo /></div>
              <div className="apple-portrait-caption">
                <div><span className="apple-caption-label">THE DEVELOPER</span><strong>Mohammad Sami Chowdhury</strong></div>
                <span className="apple-caption-index">MSC.2026</span>
              </div>
            </motion.div>
            <span className="apple-visual-index">01 — CREATIVE ENGINEERING</span>
          </motion.div>
        </div>

        <div className="apple-hero-bottomline">
          <span>Building for the web, with intention.</span>
          <a href="#home-services">DISCOVER MORE <ArrowDownRight size={14} /></a>
        </div>
      </div>
    </section>
  );
}
