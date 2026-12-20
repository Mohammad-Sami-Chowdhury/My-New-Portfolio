"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useMotionValue, useSpring, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowDownToLine, ArrowUpRight } from "lucide-react";
import { FaGithub, FaLinkedinIn, FaTwitter, FaReact } from "react-icons/fa";
import {
  SiNextdotjs,
  SiNodedotjs,
  SiMongodb,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";

const socialLinks = [
  {
    label: "GitHub",
    href: "https://github.com/Mohammad-Sami-Chowdhury",
    Icon: FaGithub,
    className: "text-white",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/chowdhury-sami/",
    Icon: FaLinkedinIn,
    className: "text-[#0A66C2]",
  },
  {
    label: "X",
    href: "https://x.com/Chowdhury_Sami_/",
    Icon: FaTwitter,
    className: "text-white",
  },
];

const technologies = [
  { name: "React", Icon: FaReact },
  { name: "Next.js", Icon: SiNextdotjs },
  { name: "Node.js", Icon: SiNodedotjs },
  { name: "MongoDB", Icon: SiMongodb },
  { name: "Tailwind CSS", Icon: SiTailwindcss },
  { name: "TypeScript", Icon: SiTypescript },
];

const technologyColors = {
  React: "text-[#61DAFB]",
  "Next.js": "text-white",
  "Node.js": "text-[#5FA04E]",
  MongoDB: "text-[#47A248]",
  "Tailwind CSS": "text-[#06B6D4]",
  TypeScript: "text-[#3178C6]",
};

function SocialLinks({ mobile = false }) {
  return (
    <div
      aria-label="Social links"
      className={
        mobile
          ? "mt-6 flex w-full items-center justify-center gap-3"
          : "absolute right-[3.5%] top-[54%] z-30 hidden -translate-y-1/2 flex-col gap-2 rounded-full border border-[#A3D977]/25 bg-[#141414]/75 p-2 shadow-[0_0_28px_rgba(163,217,119,.08)] backdrop-blur-xl lg:flex"
      }
    >
      {socialLinks.map(({ label, href, Icon, className }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className={
            mobile
              ? "flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[.045] transition hover:-translate-y-0.5 hover:border-[#A3D977]/50"
              : "flex h-10 w-10 items-center justify-center rounded-full text-xl transition hover:bg-white/[.08] hover:scale-105"
          }
        >
          <Icon className={className} aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

function TechnologyBar({ mobile = false }) {
  if (mobile) {
    return (
      <div className="hero-tech-marquee relative z-40 mx-5 mt-9 mb-7 overflow-hidden rounded-2xl border border-white/[.16] bg-[#141414]/90 py-4 backdrop-blur-xl">
        <div className="hero-tech-track flex w-max items-center">
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-6 pr-6">
              {technologies.map(({ name, Icon }) => (
                <div key={name} className="flex shrink-0 items-center gap-3 whitespace-nowrap">
                  <Icon aria-hidden="true" className={technologyColors[name]} size={name === "Tailwind CSS" ? 29 : 24} />
                  <span className="text-xs font-medium text-white/90">{name}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
        <style jsx>{`
          .hero-tech-track { animation: hero-tech-scroll 26s linear infinite; will-change: transform; }
          .hero-tech-marquee:hover .hero-tech-track, .hero-tech-marquee:active .hero-tech-track { animation-play-state: paused; }
          @keyframes hero-tech-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
          @media (prefers-reduced-motion: reduce) { .hero-tech-track { animation: none; } }
        `}</style>
      </div>
    );
  }

  return (
    <div className="absolute bottom-[26px] left-1/2 z-40 flex w-[min(76%,1170px)] -translate-x-1/2 items-center justify-between gap-5 overflow-x-auto rounded-full border border-white/[.17] bg-[#141414]/80 px-7 py-4 backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {technologies.map(({ name, Icon }, index) => (
        <div key={name} className="flex shrink-0 items-center gap-5">
          <div className="flex items-center gap-3 whitespace-nowrap">
            <Icon aria-hidden="true" className={technologyColors[name]} size={name === "Tailwind CSS" ? 29 : 24} />
            <span className="text-xs font-medium text-white/90 sm:text-sm">{name}</span>
          </div>
          {index < technologies.length - 1 && <span className="h-8 w-px shrink-0 bg-white/25" />}
        </div>
      ))}
    </div>
  );
}

function KineticHeading({ mobile = false, reduceMotion = false }) {
  const words = ["Web", "developer."];
  return (
    <h1 className={mobile ? "flex flex-wrap gap-x-[.22em] text-[clamp(2.35rem,9vw,3.6rem)] font-bold leading-[1.02] tracking-[-.055em] text-white" : "flex flex-wrap gap-x-[.22em] whitespace-nowrap text-[clamp(2.35rem,4.1vw,3.2rem)] font-bold leading-[1.06] tracking-[-.055em] text-white"} aria-label="Web developer.">
      {words.map((word, wordIndex) => (
        <span key={word} className="inline-flex overflow-hidden pb-[.08em]">
          {Array.from(word).map((character, index) => (
            <motion.span
              key={word + index}
              aria-hidden="true"
              initial={reduceMotion ? false : { y: "115%", rotateX: -75, opacity: 0 }}
              animate={{ y: "0%", rotateX: 0, opacity: 1 }}
              transition={{ duration: reduceMotion ? 0 : .82, delay: reduceMotion ? 0 : .28 + wordIndex * .18 + index * .035, ease: [0.16, 1, 0.3, 1] }}
              className={wordIndex === 1 ? "inline-block origin-bottom text-[#A3D977]" : "inline-block origin-bottom"}
              style={{ transformPerspective: 700 }}
            >
              {character === " " ? "\u00a0" : character}
            </motion.span>
          ))}
        </span>
      ))}
    </h1>
  );
}

export default function HomeHero() {
  const reduceMotion = useReducedMotion();
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -68]);
  const titleOpacity = useTransform(scrollYProgress, [0, .78, 1], [1, .9, 0]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 92]);
  const orbitRotation = useTransform(scrollYProgress, [0, 1], [0, 42]);
  const pointerX = useSpring(useMotionValue(0), { stiffness: 70, damping: 22 });
  const pointerY = useSpring(useMotionValue(0), { stiffness: 70, damping: 22 });
  const portraitOffsetY = useTransform([pointerY, portraitY], ([pointer, scroll]) => pointer + scroll);
  const handleHeroPointer = (event) => {
    if (reduceMotion || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - bounds.left - bounds.width / 2) / bounds.width) * -12);
    pointerY.set(((event.clientY - bounds.top - bounds.height / 2) / bounds.height) * -8);
  };
  const resetHeroPointer = () => { pointerX.set(0); pointerY.set(0); };

  return (
    <section ref={heroRef} onPointerMove={handleHeroPointer} onPointerLeave={resetHeroPointer} className="home-hero relative isolate min-h-[850px] overflow-hidden bg-[#101010] text-white lg:min-h-[864px]">
      <motion.div aria-hidden="true" style={reduceMotion ? undefined : { rotate: orbitRotation }} className="pointer-events-none absolute right-[-12rem] top-[18%] z-[2] hidden h-[min(76vw,900px)] w-[min(76vw,900px)] rounded-full border border-[#A3D977]/[.12] lg:block">
        <div className="absolute inset-[13%] rounded-full border border-dashed border-[#A3D977]/[.16]" />
        <span className="absolute left-[17%] top-[19%] h-2 w-2 rounded-full bg-[#A3D977] shadow-[0_0_22px_#A3D977]" />
        <span className="absolute bottom-[18%] right-[24%] h-1.5 w-1.5 rounded-full bg-white/70" />
      </motion.div>
      {/* Double Outline Circle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-250px] top-[470px] z-[1] hidden h-[1000px] w-[1000px] rounded-full border border-[#A3D977]/30 lg:block"
      >
        <div className="absolute inset-[120px] rounded-full border border-[#A3D977]/20" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[.10]"
        style={{
          backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=%270 0 180 180%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%27.9%27 numOctaves=%274%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27 opacity=%27.16%27/%3E%3C/svg%3E')",
        }}
      />

      {/* Mobile/tablet */}
      <div className="relative z-20 mx-auto flex min-h-[850px] max-w-[720px] flex-col pb-2 pt-6 lg:hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[92px] z-0 overflow-hidden text-center">
          <span data-parallax-speed="-0.035" className="block whitespace-nowrap text-[15vw] font-black uppercase leading-none tracking-[-.085em] text-[#d7d9d2]/[.22]">
            MOHAMMAD SAMI
          </span>
        </div>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : .75, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-auto mt-0 h-[370px] w-full max-w-[520px] sm:h-[440px]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[18%] z-0 h-[250px] w-[250px] -translate-x-1/2 rounded-full blur-[48px] sm:h-[320px] sm:w-[320px] sm:blur-[64px]"
            style={{
              background: "radial-gradient(circle, rgba(163,217,119,.48) 0%, rgba(163,217,119,.24) 42%, rgba(163,217,119,.08) 68%, transparent 78%)",
            }}
          />
          <Image
            src="/photo.png"
            alt="Mohammad Sami"
            fill
            priority
            sizes="(max-width: 640px) 100vw, 520px"
            className="z-10 object-contain object-bottom"
            style={{
              WebkitMaskImage: "linear-gradient(to bottom, #000 64%, rgba(0,0,0,.9) 76%, rgba(0,0,0,.48) 89%, transparent 100%)",
              maskImage: "linear-gradient(to bottom, #000 64%, rgba(0,0,0,.9) 76%, rgba(0,0,0,.48) 89%, transparent 100%)",
            }}
          />
        </motion.div>
        <div className="relative z-20 mx-6 mt-3 sm:mx-9">
          <span className="mb-4 block h-[3px] w-12 bg-[#A3D977]" />
          <h1 className="text-[clamp(2.35rem,9vw,3.6rem)] font-bold leading-[1.02] tracking-[-.055em] text-white">
            Web <span className="text-[#A3D977]">developer.</span>
          </h1>
          <p className="mt-4 max-w-[470px] text-[15px] leading-[1.65] text-white/60 sm:text-base">
            I build thoughtful digital experiences through modern web technologies.
          </p>
          <div className="mt-7 grid grid-cols-2 items-center gap-2 sm:gap-3">
            <Link
              href="/projects"
              className="inline-flex min-h-12 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#A3D977] px-3 text-[12px] font-semibold text-[#101010] shadow-[0_8px_28px_rgba(163,217,119,.15)] transition hover:brightness-105 sm:gap-2 sm:px-5 sm:text-sm"
            >
              Explore my work <ArrowUpRight size={16} />
            </Link>
            <a
              href="/resume.pdf"
              download="Mohammad-Sami-CV.pdf"
              className="inline-flex min-h-12 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/35 px-3 text-[12px] font-medium text-white/90 transition hover:border-[#A3D977] hover:text-[#A3D977] sm:gap-2 sm:px-5 sm:text-sm"
            >
              Download CV <ArrowDownToLine size={15} />
            </a>
          </div>
          <SocialLinks mobile />
        </div>
        <TechnologyBar mobile />
      </div>

      {/* Desktop */}
      <div className="hidden lg:block">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[190px] z-0 overflow-hidden text-center">
          <motion.span
            initial={reduceMotion ? false : { opacity: 0, y: 28, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
            transition={{ duration: reduceMotion ? 0 : 1.2, delay: reduceMotion ? 0 : .12, ease: [0.76, 0, 0.24, 1] }}
            data-parallax-speed="-0.045" className="block whitespace-nowrap text-[clamp(8rem,14.3vw,14rem)] font-black uppercase leading-[.78] tracking-[-.085em] text-[#d7d9d2]/[.25]"
          >
            MOHAMMAD SAMI
          </motion.span>
        </div>
        {/* Glow behind portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[18%] z-[1] hidden h-[750px] w-[750px] -translate-x-1/2 rounded-full blur-[140px] lg:block"
          style={{
            background: "radial-gradient(circle, rgba(163,217,119,0.55) 0%, rgba(163,217,119,0.30) 35%, rgba(163,217,119,0.12) 60%, transparent 75%)",
          }}
        />
        <SocialLinks />
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 34, scale: .975, clipPath: "inset(12% 0 0 0)" }}
          animate={{ opacity: 1, y: 0, scale: 1, clipPath: "inset(0% 0 0 0)" }}
          transition={{ duration: reduceMotion ? 0 : 1.3, delay: reduceMotion ? 0 : .28, ease: [0.22, 1, 0.36, 1] }}
          style={reduceMotion ? undefined : { x: pointerX, y: portraitOffsetY }}
          className="pointer-events-none absolute bottom-0 z-10 h-[90%] w-full -translate-x-1/2"
        >
          <Image
            src="/photo.png"
            alt="Mohammad Sami"
            fill
            priority
            sizes="72vw"
            className="object-contain object-bottom"
          />
        </motion.div>
        <div className="relative z-20 mx-auto min-h-[864px] max-w-[1536px]">
          <div className="absolute left-[5.5%] top-[420px] z-30 w-[min(460px,43%)]">
            <span className="mb-4 block h-[3px] w-[68px] bg-[#A3D977]" />
            <h1 className="whitespace-nowrap text-[clamp(2.35rem,4.1vw,3.2rem)] font-bold leading-[1.06] tracking-[-.055em] text-white">
              Web <span className="text-[#A3D977]">developer.</span>
            </h1>
            <p className="mt-5 max-w-[430px] text-[clamp(.95rem,1.5vw,1.2rem)] leading-[1.55] text-white/55">
              I build thoughtful digital experiences through modern web technologies.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4 pb-8">
              <Link
                href="/projects"
                className="inline-flex min-h-[50px] items-center gap-3 rounded-full bg-[#A3D977] px-6 text-sm font-semibold text-[#101010] shadow-[0_8px_34px_rgba(163,217,119,.16)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105"
              >
                Explore my work <ArrowUpRight size={18} />
              </Link>
              <a
                href="/resume.pdf"
                download="Mohammad-Sami-CV.pdf"
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-white/35 px-5 text-sm font-medium text-white/85 transition hover:border-[#A3D977] hover:text-[#A3D977]"
              >
                Download CV <ArrowDownToLine size={16} />
              </a>
            </div>
          </div>
          <TechnologyBar />
        </div>
      </div>
    </section>
  );
}
