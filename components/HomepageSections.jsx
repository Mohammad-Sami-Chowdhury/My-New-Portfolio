"use client";

import { useEffect, useState } from "react";
import ScrollReveal from "@/components/ScrollReveal";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import Image from "next/image";
import { ResponsiveGlass as Glass } from "@/components/ResponsiveGlisse";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Braces,
  CheckCircle2,
  Code2,
  Database,
  Github,
  Globe2,
  Layers3,
  Rocket,
  Server,
  Sparkles,
  Workflow,
} from "lucide-react";

const services = [
  {
    icon: Code2,
    title: "Frontend Development",
    description:
      "Responsive, accessible interfaces with thoughtful interactions and a consistent experience across screen sizes.",
    tags: ["React", "Next.js", "Tailwind CSS"],
  },
  {
    icon: Server,
    title: "Backend Development",
    description:
      "Reliable server-side features, authentication, API integrations, and application logic built around real needs.",
    tags: ["Node.js", "Express.js", "REST APIs"],
  },
  {
    icon: Database,
    title: "Database & Integration",
    description:
      "Structured data models and dependable integrations that help the different parts of an application work together.",
    tags: ["MongoDB", "Mongoose", "Cloudinary"],
  },
];

const technologies = [
  { name: "JavaScript", group: "Language" },
  { name: "React", group: "Frontend" },
  { name: "Next.js", group: "Frontend" },
  { name: "Tailwind CSS", group: "Styling" },
  { name: "Node.js", group: "Backend" },
  { name: "Express.js", group: "Backend" },
  { name: "MongoDB", group: "Database" },
  { name: "Mongoose", group: "Database" },
  { name: "Git & GitHub", group: "Workflow" },
  { name: "Cloudinary", group: "Media" },
  { name: "REST APIs", group: "Integration" },
  { name: "Framer Motion", group: "Animation" },
];

const strengths = [
  {
    icon: Workflow,
    title: "Thoughtful problem-solving",
    description:
      "I focus on understanding the goal first, then choosing a practical approach instead of adding complexity for its own sake.",
  },
  {
    icon: Layers3,
    title: "Full-stack perspective",
    description:
      "I consider the complete experience—from the interface people use to the APIs and data that power it.",
  },
  {
    icon: Rocket,
    title: "Built to keep improving",
    description:
      "I value readable code, responsive layouts, useful feedback, and continuous refinement after the first release.",
  },
];

function SectionHeading({ eyebrow, title, accent, description }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
      <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--accent)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
        <Sparkles size={13} />
        {eyebrow}
      </span>
      <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl xl:text-5xl">
        {title} <span className="text-[var(--accent)]">{accent}</span>
      </h2>
      {description ? (
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-zinc-400 sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}

function MobileAutoCarousel({ items, renderItem, delay = 4500 }) {
  return (
    <div className="md:hidden">
      <Swiper
        modules={[Autoplay, Pagination]}
        loop={items.length > 1}
        autoplay={
          items.length > 1
            ? {
                delay,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }
            : false
        }
        speed={650}
        spaceBetween={14}
        slidesPerView={1}
        pagination={{ clickable: true }}
        watchOverflow
        className="homepage-mobile-swiper !overflow-visible"
      >
        {items.map((item, index) => (
          <SwiperSlide
            key={item._id || item.slug || item.title || index}
            className="!h-auto"
          >
            {renderItem(item, index)}
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

function ServiceCard({ service, index }) {
  const Icon = service.icon;

  return (
    <Glass
      role="article"
      interactive
      className="sami-glass-card h-full rounded-2xl p-6"
      style={{ borderRadius: 16 }}
    >
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--accent)] text-[var(--accent)]">
        <Icon size={22} />
      </div>
      <span className="text-xs font-semibold tracking-widest text-zinc-600">
        0{index + 1}
      </span>
      <h3 className="mt-2 text-xl font-semibold text-white">{service.title}</h3>
      <p className="mt-3 text-sm leading-7 text-zinc-400">
        {service.description}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {service.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-white/5 px-3 py-1 text-xs text-zinc-300"
          >
            {tag}
          </span>
        ))}
      </div>
    </Glass>
  );
}

function ProjectCard({ project }) {
  return (
    <Glass
      role="article"
      interactive
      className="sami-glass-card group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl"
      style={{ borderRadius: 16 }}
    >
      <Link
        href={`/projects/${project.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-white/5"
        aria-label={`View ${project.title}`}
      >
        {project.coverImage?.url ? (
          <Image
            src={project.coverImage.url}
            alt={project.coverImage.alt || project.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-400/10 to-transparent">
            <Code2 size={42} className="text-accent/75" strokeWidth={1.2} />
          </div>
        )}
        <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-xs text-white backdrop-blur">
          {project.category || "Project"}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <Link href={`/projects/${project.slug}`} className="group/title">
          <h3 className="line-clamp-1 text-lg font-semibold text-white transition group-hover/title:text-[var(--accent)]">
            {project.title}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-zinc-400">
          {project.excerpt || "Explore the details of this project."}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {(project.techStack || []).slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-zinc-300"
            >
              {tech}
            </span>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)]"
          >
            View project <ArrowUpRight size={15} />
          </Link>
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open live ${project.title}`}
              className="text-zinc-400 transition hover:text-white"
            >
              <Globe2 size={17} />
            </a>
          ) : project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${project.title} GitHub repository`}
              className="text-zinc-400 transition hover:text-white"
            >
              <Github size={17} />
            </a>
          ) : null}
        </div>
      </div>
    </Glass>
  );
}

function BlogCard({ post }) {
  return (
    <Glass
      role="article"
      interactive
      className="sami-glass-card group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl"
      style={{ borderRadius: 16 }}
    >
      <Link
        href={`/blog/${post.slug}`}
        className="relative block aspect-[16/9] overflow-hidden bg-white/5"
        aria-label={`Read ${post.title}`}
      >
        {post.coverImage?.url ? (
          <Image
            src={post.coverImage.url}
            alt={post.coverImage.alt || post.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-400/10 to-transparent">
            <BookOpen size={42} className="text-accent/75" strokeWidth={1.2} />
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3 text-xs text-zinc-500">
          <span className="truncate text-[var(--accent)]">{post.category}</span>
          {post.readingTime ? <span>{post.readingTime} min read</span> : null}
        </div>
        <Link href={`/blog/${post.slug}`} className="mt-3">
          <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-white transition group-hover:text-[var(--accent)]">
            {post.title}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-zinc-400">
          {post.excerpt}
        </p>
        <Link
          href={`/blog/${post.slug}`}
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)]"
        >
          Read article <ArrowUpRight size={15} />
        </Link>
      </div>
    </Glass>
  );
}

export default function HomepageSections() {
  const [projects, setProjects] = useState([]);
  const [posts, setPosts] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetch("/api/projects?homepage=true", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.message || "Unable to load projects");
        return data;
      })
      .then((data) => {
        if (!active) return;
        setProjects((data.projects || []).slice(0, 3));
      })
      .catch((error) => console.error("Homepage projects:", error))
      .finally(() => {
        if (active) setProjectsLoading(false);
      });

    fetch("/api/blog?homepage=true", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.message || "Unable to load articles");
        return data;
      })
      .then((data) => {
        if (!active) return;
        setPosts((data.featuredPosts || []).slice(0, 3));
      })
      .catch((error) => console.error("Homepage blog posts:", error))
      .finally(() => {
        if (active) setPostsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="container mx-auto w-full py-16 sm:py-20">
        <SectionHeading
          eyebrow="What I do"
          title="Turning ideas into"
          accent="digital products"
          description="I help bring web application ideas to life with clean interfaces, dependable functionality, and connected systems."
        />
        <div className="md:hidden">
          <MobileAutoCarousel
            items={services}
            delay={4500}
            renderItem={(service, index) => (
              <ServiceCard service={service} index={index} />
            )}
          />
        </div>
        <div className="hidden gap-4 md:grid md:grid-cols-3">
          {services.map((service, index) => (
            <ScrollReveal
              key={service.title}
              delay={index * 0.1}
              className="h-full"
            >
              <ServiceCard service={service} index={index} />
            </ScrollReveal>
          ))}
        </div>
      </section>

      <section className="w-full border-y border-white/10 bg-white/5 py-16 sm:py-20">
        <div className="container mx-auto">
          <SectionHeading
            eyebrow="Tools I work with"
            title="My technology"
            accent="stack"
            description="A selection of tools and technologies I use to build and improve digital experiences."
          />
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {technologies.map((technology, index) => (
              <ScrollReveal key={technology.name} delay={(index % 4) * 0.07}>
                <div className="group flex min-h-[76px] items-center gap-3 rounded-xl border border-white/10 bg-[#101612] px-4 py-3 transition hover:border-[var(--accent)]">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--accent)]">
                    <Braces size={17} />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-white">
                      {technology.name}
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      {technology.group}
                    </span>
                  </span>
                </div>
              </ScrollReveal>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-zinc-500">
            Always learning and exploring better ways to build.
          </p>
        </div>
      </section>

      <section className="container mx-auto w-full py-16 sm:py-20">
        <SectionHeading
          eyebrow="Selected work"
          title="A few things"
          accent="I've built"
          description="A quick look at selected projects. Visit the projects page to explore the full collection."
        />
        {projectsLoading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-[390px] animate-pulse rounded-2xl border border-white/10 bg-white/5"
              />
            ))}
          </div>
        ) : projects.length ? (
          <>
            <MobileAutoCarousel
              items={projects}
              delay={4500}
              renderItem={(project) => <ProjectCard project={project} />}
            />
            <div className="hidden gap-5 md:grid md:grid-cols-2 xl:grid-cols-3">
              {projects.map((project, index) => (
                <ScrollReveal
                  key={project._id || project.slug}
                  delay={index * 0.1}
                  className="h-full"
                >
                  <ProjectCard project={project} />
                </ScrollReveal>
              ))}
            </div>
          </>
        ) : (
          <p className="rounded-2xl border border-white/10 bg-white/5 px-5 py-10 text-center text-sm text-zinc-400">
            Featured projects will appear here soon.
          </p>
        )}
        <div className="mt-9 flex justify-center">
          <Glass
            interactive
            className="sami-cta-glass inline-flex rounded-full"
            style={{
              borderRadius: 999,
              "--lg-glass": "rgba(8, 13, 11, 0.38)",
              "--lg-glass-depth": 0.55,
              "--lg-glass-bend": 1.7,
              "--lg-glass-dispersion": 1.25,
              "--lg-glass-zoom": 1.18,
              "--lg-blur": "0px",
              "--lg-filter": "saturate(1.2)",
              "--lg-rim-shine": 0.85,
            }}
          >
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-transparent px-6 py-3 text-sm font-semibold text-white transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Explore all projects <ArrowRight size={16} />
            </Link>
          </Glass>
        </div>
      </section>

      <section className="w-full border-y border-white/10 bg-white/5 py-16 sm:py-20">
        <div className="container mx-auto">
          <SectionHeading
            eyebrow="The way I work"
            title="More than just"
            accent="writing code"
            description="A good result comes from understanding the problem, making clear decisions, and caring about the details."
          />
          <div className="mx-auto max-w-5xl md:hidden">
            <MobileAutoCarousel
              items={strengths}
              delay={4000}
              renderItem={(strength, index) => {
                const Icon = strength.icon;
                return (
                  <Glass
                    role="article"
                    interactive
                    className="sami-glass-card h-full rounded-2xl p-6"
                    style={{ borderRadius: 16 }}
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--accent)]">
                        <Icon size={21} />
                      </span>
                      <span className="text-sm font-semibold tracking-widest text-zinc-600">
                        0{index + 1}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">
                      {strength.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-zinc-400">
                      {strength.description}
                    </p>
                  </Glass>
                );
              }}
            />
          </div>
          <div className="mx-auto hidden max-w-5xl items-stretch gap-4 md:grid md:grid-cols-3">
            {strengths.map((strength, index) => {
              const Icon = strength.icon;
              return (
                <ScrollReveal
                  key={strength.title}
                  delay={index * 0.1}
                  className="h-full"
                >
                  <Glass
                    role="article"
                    interactive
                    className="sami-glass-card flex h-full min-h-[250px] flex-col rounded-2xl p-6"
                    style={{ borderRadius: 16 }}
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--accent)]">
                        <Icon size={21} />
                      </span>
                      <span className="text-sm font-semibold tracking-widest text-zinc-600">
                        0{index + 1}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">
                      {strength.title}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-7 text-zinc-400">
                      {strength.description}
                    </p>
                  </Glass>
                </ScrollReveal>
              );
            })}
          </div>
          <div className="mx-auto mt-7 flex max-w-5xl flex-wrap justify-center gap-x-6 gap-y-3 text-xs text-zinc-400">
            {[
              "Responsive-first",
              "Maintainable code",
              "Continuous learning",
            ].map((item) => (
              <span key={item} className="inline-flex items-center gap-2">
                <CheckCircle2 size={14} className="text-[var(--accent)]" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto w-full py-16 sm:py-20">
        <SectionHeading
          eyebrow="From the blog"
          title="Notes, ideas &"
          accent="insights"
          description="Some recent articles and thoughts on technology, learning, and building for the web."
        />
        {postsLoading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-[350px] animate-pulse rounded-2xl border border-white/10 bg-white/5"
              />
            ))}
          </div>
        ) : posts.length ? (
          <>
            <MobileAutoCarousel
              items={posts}
              delay={5000}
              renderItem={(post) => <BlogCard post={post} />}
            />
            <div className="hidden gap-5 md:grid md:grid-cols-2 xl:grid-cols-3">
              {posts.map((post, index) => (
                <ScrollReveal
                  key={post._id || post.slug}
                  delay={index * 0.1}
                  className="h-full"
                >
                  <BlogCard post={post} />
                </ScrollReveal>
              ))}
            </div>
          </>
        ) : (
          <p className="rounded-2xl border border-white/10 bg-white/5 px-5 py-10 text-center text-sm text-zinc-400">
            New articles will appear here when they are published.
          </p>
        )}
        <div className="mt-9 flex justify-center">
          <Glass
            interactive
            className="sami-cta-glass inline-flex rounded-full"
            style={{
              borderRadius: 999,
              "--lg-glass": "rgba(8, 13, 11, 0.38)",
              "--lg-glass-depth": 0.55,
              "--lg-glass-bend": 1.7,
              "--lg-glass-dispersion": 1.25,
              "--lg-glass-zoom": 1.18,
              "--lg-blur": "0px",
              "--lg-filter": "saturate(1.2)",
              "--lg-rim-shine": 0.85,
            }}
          >
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-transparent px-6 py-3 text-sm font-semibold text-white transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Visit the blog <ArrowRight size={16} />
            </Link>
          </Glass>
        </div>
      </section>
    </>
  );
}

export function HomepageCTA() {
  return (
    <ScrollReveal y={18}>
      <section className="container mx-auto w-full pb-16 sm:pb-20">
        <div className="relative overflow-hidden rounded-3xl border border-[var(--accent)] bg-[radial-gradient(ellipse_at_top_right,rgba(0,225,135,0.13),transparent_55%),linear-gradient(135deg,#111a14,#0c100e)] px-6 py-10 text-center sm:px-10 sm:py-14">
          <div className="relative mx-auto max-w-2xl">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
              <Sparkles size={13} /> Have a project in mind?
            </span>
            <h2 className="text-3xl font-bold leading-tight text-white sm:text-4xl">
              Let&apos;s build something
              <span className="text-[var(--accent)]"> meaningful.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-zinc-400 sm:text-base">
              Have an idea, a question, or a project you would like to discuss?
              I&apos;d be glad to hear about it.
            </p>
            <Link
              href="/contact"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[#06110b] transition hover:-translate-y-0.5 hover:shadow-[0_10px_35px_rgba(0,225,135,0.2)]"
            >
              Get in touch <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </ScrollReveal>
  );
}
