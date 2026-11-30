"use client";

import Link from "next/link";
import { ResponsiveGlass as Glass } from "@/components/ResponsiveGlisse";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Code2,
  Database,
  Layers3,
  Smartphone,
  Sparkles,
} from "lucide-react";

const services = [
  {
    num: "01",
    title: "Front-end Development",
    description:
      "Responsive, accessible, and engaging interfaces that turn ideas into smooth digital experiences across every screen.",
    icon: Code2,
    tags: ["HTML & CSS", "JavaScript", "React.js", "Next.js", "Tailwind CSS"],
  },
  {
    num: "02",
    title: "Back-end Development",
    description:
      "Secure server-side foundations, practical APIs, and database integrations that keep applications reliable and scalable.",
    icon: Database,
    tags: ["Node.js", "Express.js", "MongoDB", "REST APIs", "Authentication"],
  },
  {
    num: "03",
    title: "Full-stack Development",
    description:
      "Complete web solutions connecting polished frontends with dependable backends, from the first component to deployment.",
    icon: Layers3,
    tags: ["MERN Stack", "Next.js", "API Integration", "Cloudinary"],
  },
  {
    num: "04",
    title: "Mobile App Development",
    description:
      "Cross-platform mobile experiences with thoughtful interfaces and a consistent feel across iOS and Android.",
    icon: Smartphone,
    tags: ["React Native", "Expo", "Cross-platform UI"],
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

function ServiceCard({ service }) {
  const Icon = service.icon;

  return (
    <motion.div
      variants={cardVariants}
      className="h-full">
      <Glass role="article" interactive className="sami-glass-card group relative flex h-full flex-col overflow-hidden rounded-3xl p-6 sm:p-8" style={{ borderRadius: 24 }}
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-accent/10 blur-3xl transition-opacity duration-500 group-hover:bg-accent/15" />

      <div className="relative flex items-start justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/20 bg-accent/10 text-[var(--accent)] transition-all duration-500 group-hover:scale-105 group-hover:border-accent/40 group-hover:bg-accent/15">
          <Icon size={25} strokeWidth={1.7} />
        </div>
        <span className="font-mono text-sm tracking-[0.2em] text-white/30 transition-colors duration-300 group-hover:text-[var(--accent)]">
          {service.num}
        </span>
      </div>

      <div className="relative mt-8">
        <h2 className="text-2xl font-semibold leading-tight text-white transition-colors duration-300 group-hover:text-[var(--accent)] sm:text-[27px]">
          {service.title}
        </h2>
        <p className="mt-4 max-w-xl text-sm leading-7 text-white/55 sm:text-[15px]">
          {service.description}
        </p>
      </div>

      <div className="relative mt-7 flex flex-wrap gap-2">
        {service.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/60 transition-colors duration-300 group-hover:border-white/15 group-hover:text-white/75"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="relative mt-8 border-t border-white/10 pt-5">
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 text-sm font-medium text-white/70 transition-all duration-300 hover:gap-3 hover:text-[var(--accent)]"
        >
          Discuss a project
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </Glass>
    </motion.div>
  );
}

export default function Services() {
  return (
    <section className="relative overflow-hidden py-14 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute left-1/2 top-20 h-72 w-72 -translate-x-1/2 rounded-full bg-accent/5 blur-[110px]" />

      <div className="container relative mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="mx-auto mb-12 max-w-3xl text-center sm:mb-16"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-2 text-xs font-medium tracking-[0.16em] text-[var(--accent)]">
            <Sparkles size={14} />
            WHAT I CAN DO
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Services that bring
            <span className="mt-2 block text-[var(--accent)]">your ideas to life.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-white/55 sm:text-base">
            From building responsive interfaces to developing complete web
            applications, I help turn your ideas into useful digital products.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
          className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2"
        >
          {services.map((service) => (
            <ServiceCard key={service.num} service={service} />
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="relative mt-8 overflow-hidden rounded-3xl border border-accent/20 bg-accent/5 p-7 sm:mt-12 sm:p-10"
        >
          <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-[var(--accent)]">
                HAVE A PROJECT IN MIND?
              </p>
              <h2 className="text-2xl font-semibold text-white sm:text-3xl">
                Let&apos;s build something meaningful.
              </h2>
              <p className="mt-3 text-sm leading-7 text-white/55">
                Tell me what you are planning. We can discuss the right approach
                for your next project.
              </p>
            </div>
            <Glass interactive className="sami-cta-glass inline-flex shrink-0 rounded-full" style={{
            borderRadius: 999,
            "--lg-glass": "rgba(8, 13, 11, 0.38)",
            "--lg-glass-depth": 0.55,
            "--lg-glass-bend": 1.7,
            "--lg-glass-dispersion": 1.25,
            "--lg-glass-zoom": 1.18,
            "--lg-blur": "0px",
            "--lg-filter": "saturate(1.2)",
            "--lg-rim-shine": 0.85,
          }}>
              <Link
                href="/contact"
                className="inline-flex items-center gap-3 rounded-full border border-[var(--accent)]/60 bg-transparent px-6 py-3.5 text-sm font-semibold text-[var(--accent)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-white"
              >
                Let&apos;s Talk
                <ArrowDownRight size={18} />
              </Link>
            </Glass>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
