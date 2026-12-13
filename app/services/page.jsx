"use client";

import Link from "next/link";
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
    <motion.article variants={cardVariants} className="group grid gap-5 border-t border-white/[0.10] py-7 transition-colors duration-300 hover:border-accent/45 sm:grid-cols-[72px_minmax(0,1fr)_auto] sm:items-start sm:gap-7 sm:py-9">
      <div className="flex items-center justify-between sm:block">
        <span className="font-mono text-sm tracking-[0.18em] text-accent">{service.num}</span>
        <span className="flex h-10 w-10 items-center justify-center border border-white/10 text-white/65 transition-colors group-hover:border-accent/35 group-hover:text-accent sm:mt-5"><Icon size={21} strokeWidth={1.5} /></span>
      </div>
      <div className="min-w-0">
        <h2 className="text-2xl font-semibold tracking-tight text-white transition-colors group-hover:text-accent sm:text-3xl">{service.title}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/55 sm:text-[15px]">{service.description}</p>
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2">{service.tags.map((tag) => <span key={tag} className="text-xs text-white/40 before:mr-2 before:text-accent before:content-['/']">{tag}</span>)}</div>
      </div>
      <Link href="/contact" aria-label={`Discuss ${service.title}`} className="inline-flex w-fit items-center gap-2 text-sm font-medium text-white/55 transition-colors hover:text-accent sm:mt-2">Discuss <ArrowUpRight size={16} /></Link>
    </motion.article>
  );
}

export default function Services() {
  return (
    <section className="relative overflow-hidden py-12 sm:py-16 lg:py-20">
      <div className="hidden" />

      <div className="container relative mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="mb-12 max-w-3xl text-left sm:mb-16"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-2 text-xs font-medium tracking-[0.16em] text-[var(--accent)]">
            <Sparkles size={14} />
            WHAT I CAN DO
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Services that bring
            <span className="mt-2 block text-accent">your ideas to life.</span>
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
          className="border-b border-white/[0.10]"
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
          className="relative mt-12 overflow-hidden border-y border-white/[0.10] py-8 sm:mt-16 sm:py-10"
        >
          <div className="hidden" />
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
            <Link
              href="/contact"
              className="inline-flex shrink-0 items-center gap-3 border border-accent/50 px-6 py-3.5 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-[#101010]"
            >
              Let&apos;s Talk
              <ArrowDownRight size={18} />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
