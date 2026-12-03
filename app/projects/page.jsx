"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  ExternalLink,
  Layers3,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { SiGithub } from "react-icons/si";

const plainText = (value = "") =>
  value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

function ProjectCard({ project, index, reduceMotion }) {
  const description = project.excerpt || plainText(project.description || "");
  const technologies = (project.techStack || []).slice(0, 4);

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay: Math.min(index % 3, 2) * 0.07 }}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-accent/20 bg-white/[0.025] transition-colors duration-300 hover:border-accent/50 hover:bg-accent/[0.025]"
    >
      <Link
        href={`/projects/${project.slug}`}
        aria-label={`View ${project.title} project details`}
        className="relative block aspect-[16/10] overflow-hidden bg-white/[0.04]"
      >
        {project.coverImage?.url ? (
          <Image
            src={project.coverImage.url}
            alt={project.coverImage.alt || project.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-400/10 via-white/[0.02] to-transparent">
            <Code2 className="h-12 w-12 text-accent/70" strokeWidth={1.2} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080D0B]/55 via-transparent to-transparent" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          {project.featured && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/45 bg-accent/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-accent backdrop-blur">
              <Sparkles size={12} /> FEATURED
            </span>
          )}
        </div>
        <span className="absolute bottom-4 right-4 grid h-10 w-10 translate-y-2 place-items-center rounded-full border border-white/20 bg-black/40 text-white opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight size={18} />
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="truncate text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            {project.category || "Project"}
          </span>
          <span className="shrink-0 text-xs tabular-nums text-white/35">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <Link href={`/projects/${project.slug}`} className="group/title">
          <h2 className="line-clamp-1 text-xl font-semibold tracking-tight text-white transition-colors group-hover/title:text-accent sm:text-2xl">
            {project.title}
          </h2>
        </Link>
        <p className="mt-3 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-white/55">
          {description ||
            "Explore the details of this project and the technologies behind it."}
        </p>

        {technologies.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {technologies.map((technology) => (
              <span
                key={technology}
                className="rounded-md border border-white/[0.08] bg-white/[0.035] px-2.5 py-1 text-[11px] font-medium text-white/65"
              >
                {technology}
              </span>
            ))}
            {(project.techStack || []).length > technologies.length && (
              <span className="px-1 py-1 text-[11px] text-white/40">
                +{project.techStack.length - technologies.length}
              </span>
            )}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white transition-colors hover:text-accent"
          >
            Explore project{" "}
            <ArrowRight
              size={15}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
          <div className="flex items-center gap-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${project.title} live project`}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white/60 transition hover:border-accent/40 hover:text-accent"
              >
                <ExternalLink size={15} />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${project.title} GitHub repository`}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white/60 transition hover:border-accent/40 hover:text-accent"
              >
                <SiGithub size={15} />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

function ProjectSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]">
      <div className="aspect-[16/10] animate-pulse bg-white/[0.06]" />
      <div className="space-y-4 p-5 sm:p-6">
        <div className="h-3 w-1/4 animate-pulse rounded bg-white/[0.08]" />
        <div className="h-6 w-2/3 animate-pulse rounded bg-white/[0.08]" />
        <div className="h-4 w-full animate-pulse rounded bg-white/[0.06]" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-white/[0.06]" />
        <div className="flex gap-2 pt-2">
          <div className="h-6 w-16 animate-pulse rounded bg-white/[0.06]" />
          <div className="h-6 w-20 animate-pulse rounded bg-white/[0.06]" />
        </div>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const reduceMotion = useReducedMotion();

  async function loadProjects(signal) {
    try {
      const response = await fetch("/api/projects", {
        signal,
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Unable to load projects.");
      setProjects(Array.isArray(data.projects) ? data.projects : []);
      setCategories(Array.isArray(data.categories) ? data.categories : []);
    } catch (err) {
      if (err.name !== "AbortError")
        setError(err.message || "Something went wrong.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/projects", {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load projects.");
        }
        return data;
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        setProjects(Array.isArray(data.projects) ? data.projects : []);
        setCategories(Array.isArray(data.categories) ? data.categories : []);
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory =
        activeCategory === "All" || project.category === activeCategory;
      const searchable = [
        project.title,
        project.excerpt,
        project.description,
        project.category,
        ...(project.techStack || []),
      ]
        .join(" ")
        .toLowerCase();
      return matchesCategory && (!query || searchable.includes(query));
    });
  }, [projects, activeCategory, search]);

  const featuredCount = projects.filter((project) => project.featured).length;
  const hasFilters = Boolean(search.trim() || activeCategory !== "All");
  const featuredProject = hasFilters
    ? null
    : projects.find((project) => project.featured) || null;
  const visibleProjects = featuredProject
    ? filteredProjects.filter(
        (project) =>
          project._id !== featuredProject._id &&
          project.slug !== featuredProject.slug
      )
    : filteredProjects;

  return (
    <main className="min-h-screen overflow-x-clip pb-20 pt-20 text-white sm:pt-24">
      <div className="container mx-auto">
        <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-white/[0.045] via-white/[0.02] to-transparent px-5 py-9 sm:px-9 sm:py-12 lg:px-12 lg:py-14">
          <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-accent/[0.08] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-emerald-500/[0.05] blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_12px_var(--accent)]" />
                Selected works
              </span>
              <p className="mt-6 text-sm font-medium text-white/45">
                Ideas turned into digital experiences.
              </p>
              <h1 className="mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                My Creative <span className="text-accent">Works.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-white/55 sm:text-base">
                A collection of applications, experiments and solutions I have
                built with curiosity, creativity and code.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:min-w-[260px]">
              <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-4">
                <Layers3 className="mb-3 h-5 w-5 text-accent" />
                <p className="text-2xl font-bold tabular-nums">
                  {loading ? "—" : projects.length}
                </p>
                <p className="mt-1 text-xs text-white/45">Published projects</p>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-4">
                <Sparkles className="mb-3 h-5 w-5 text-accent" />
                <p className="text-2xl font-bold tabular-nums">
                  {loading ? "—" : featuredCount}
                </p>
                <p className="mt-1 text-xs text-white/45">Featured works</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10 sm:mt-14" aria-label="Browse projects">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                Portfolio
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Explore my projects
              </h2>
              <p className="mt-2 text-sm text-white/45">
                {loading
                  ? "Discovering projects..."
                  : `Showing ${filteredProjects.length} of ${projects.length} projects`}
              </p>
            </div>

            <label className="relative block w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search projects or technologies..."
                aria-label="Search projects or technologies"
                className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] pl-11 pr-11 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-accent/50 focus:ring-2 focus:ring-accent/10"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-white/45 transition hover:bg-white/10 hover:text-white"
                >
                  <X size={15} />
                </button>
              )}
            </label>
          </div>

          <div className="mt-6 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {["All", ...categories].map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={active}
                  className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                    active
                      ? "border-accent bg-accent text-[#06130d] shadow-[0_0_22px_rgba(0,225,135,.12)]"
                      : "border-white/10 bg-white/[0.025] text-white/55 hover:border-white/25 hover:text-white"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {featuredProject && (
            <section className="mt-8 mb-12 sm:mb-14">
              <div className="mb-6 flex items-center gap-3">
                <span className="h-6 w-1 rounded-full bg-accent" />
                <h2 className="text-xl font-bold">Featured Project</h2>
              </div>

              <div className="group grid overflow-hidden rounded-3xl border border-accent/20 bg-white/[0.025] shadow-[0_20px_70px_rgba(0,0,0,0.16)] transition duration-300 hover:border-accent/45 hover:bg-accent/[0.02] md:grid-cols-2">
                <Link
                  href={`/projects/${featuredProject.slug}`}
                  aria-label={`Explore featured project: ${featuredProject.title}`}
                  className="relative block min-h-[260px] overflow-hidden bg-white/[0.035] md:min-h-[390px]"
                >
                  {featuredProject.coverImage?.url ? (
                    <Image
                      src={featuredProject.coverImage.url}
                      alt={featuredProject.coverImage.alt || featuredProject.title}
                      fill
                      priority
                      sizes="(max-width: 768px) 100vw, 1200px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex min-h-[260px] h-full items-center justify-center">
                      <Code2 size={58} className="text-accent" strokeWidth={1.2} />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080D0B]/35 via-transparent to-transparent" />
                </Link>

                <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-10">
                  <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-accent/35 bg-accent/[0.08] px-4 py-2 text-xs font-semibold tracking-wide text-accent">
                    <Sparkles size={14} /> Featured Project
                  </span>

                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                    {featuredProject.category || "Project"}
                  </p>
                  <Link href={`/projects/${featuredProject.slug}`} className="group/title">
                    <h3 className="mb-4 text-2xl font-bold leading-tight text-white transition-colors group-hover/title:text-accent sm:text-3xl lg:text-4xl">
                      {featuredProject.title}
                    </h3>
                  </Link>
                  <p className="mb-6 line-clamp-4 text-sm leading-7 text-white/55 sm:text-base">
                    {featuredProject.excerpt ||
                      plainText(featuredProject.description || "") ||
                      "Explore the details of this project and the technologies behind it."}
                  </p>

                  {(featuredProject.techStack || []).length > 0 && (
                    <div className="mb-7 flex flex-wrap gap-2">
                      {featuredProject.techStack.slice(0, 6).map((technology) => (
                        <span
                          key={technology}
                          className="rounded-md border border-white/[0.08] bg-white/[0.035] px-2.5 py-1.5 text-[11px] font-medium text-white/65"
                        >
                          {technology}
                        </span>
                      ))}
                      {featuredProject.techStack.length > 6 && (
                        <span className="px-1 py-1.5 text-[11px] text-white/40">
                          +{featuredProject.techStack.length - 6}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/projects/${featuredProject.slug}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-[#06130d] transition hover:-translate-y-0.5 hover:brightness-95"
                    >
                      Explore Project <ArrowUpRight size={17} />
                    </Link>
                    {featuredProject.liveUrl && (
                      <a
                        href={featuredProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-white/70 transition hover:border-accent/40 hover:text-accent"
                      >
                        Live Preview <ExternalLink size={15} />
                      </a>
                    )}
                    {featuredProject.githubUrl && (
                      <a
                        href={featuredProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${featuredProject.title} GitHub repository`}
                        className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 text-white/65 transition hover:border-accent/40 hover:text-accent"
                      >
                        <SiGithub size={17} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {error ? (
            <div className="mt-8 rounded-2xl border border-red-400/20 bg-red-400/[0.05] px-5 py-10 text-center">
              <p className="font-semibold text-white">
                We couldn’t load the projects.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-white/50">
                {error}
              </p>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setError("");
                  loadProjects();
                }}
                className="mt-5 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-[#06130d] transition hover:brightness-95"
              >
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <ProjectSkeleton key={index} />
              ))}
            </div>
          ) : visibleProjects.length > 0 ? (
            <div className="mt-8 grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visibleProjects.map((project, index) => (
                <ProjectCard
                  key={project._id || project.slug}
                  project={project}
                  index={index}
                  reduceMotion={reduceMotion}
                />
              ))}
            </div>
          ) : featuredProject ? null : (
            <div className="mt-8 rounded-2xl border border-dashed border-white/15 px-5 py-16 text-center">
              <Search className="mx-auto h-8 w-8 text-white/25" />
              <h3 className="mt-4 text-lg font-semibold text-white">
                No projects found
              </h3>
              <p className="mt-2 text-sm text-white/45">
                Try another keyword or choose a different category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All");
                }}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
              >
                Clear filters <ArrowRight size={15} />
              </button>
            </div>
          )}
        </section>

        <section className="mt-14 overflow-hidden rounded-2xl border border-accent/15 bg-gradient-to-r from-accent/[0.08] via-white/[0.025] to-transparent px-6 py-8 sm:mt-20 sm:px-10 sm:py-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                Have an idea?
              </p>
              <h2 className="mt-2 text-xl font-bold leading-snug text-white sm:text-2xl">
                Let’s build something meaningful.
              </h2>
              <p className="mt-2 text-sm text-white/50">
                Have a project in mind? I’d be happy to hear about it.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-[#06130d] transition hover:-translate-y-0.5 hover:brightness-95"
            >
              Let’s talk <ArrowUpRight size={17} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
