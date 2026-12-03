"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { sanitizeRichHtml } from "../../lib/sanitizeRichHtml";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Code2,
  ExternalLink,
  Layers3,
  Loader2,
} from "lucide-react";
import { SiGithub } from "react-icons/si";

function formatDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function ProjectDetailsPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    const controller = new AbortController();

    async function loadProject() {
      try {
        setLoading(true);
        setError("");
        const response = await fetch(
          `/api/projects/${encodeURIComponent(slug)}`,
          { cache: "no-store", signal: controller.signal }
        );
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Project not found");
        setProject(data.project);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message || "Unable to load project.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadProject();
    return () => controller.abort();
  }, [slug]);

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center text-white/60">
        <Loader2 className="mr-3 h-5 w-5 animate-spin text-accent" /> Loading project...
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center text-white">
        <div className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04]">
          <Layers3 className="h-6 w-6 text-accent" />
        </div>
        <h1 className="mt-5 text-3xl font-bold">Project not found</h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-white/50">
          {error || "This project may have been removed or is currently unavailable."}
        </p>
        <Link href="/projects" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-[#06130d] transition hover:brightness-95">
          <ArrowLeft size={16} /> Back to Projects
        </Link>
      </main>
    );
  }

  const publishedDate = formatDate(project.publishedAt || project.createdAt);

  return (
    <main className="min-h-screen overflow-x-clip pb-20 pt-8 text-white sm:pt-12">
      <article className="container mx-auto max-w-6xl">
        <Link
          href="/projects"
          className="group mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.025] px-4 py-2 text-sm text-white/60 transition hover:border-accent/30 hover:text-accent"
        >
          <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-1" />
          All projects
        </Link>

        <header className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-white/[0.045] via-white/[0.02] to-transparent px-5 py-8 sm:px-9 sm:py-11 lg:px-12">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent/[0.08] blur-3xl" />
          <div className="relative max-w-4xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-accent/25 bg-accent/[0.07] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
                {project.category || "Project"}
              </span>
              {project.featured && (
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-white/60">
                  Featured work
                </span>
              )}
            </div>

            <h1 className="mt-5 break-words text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              {project.title}
            </h1>
            {project.excerpt && (
              <p className="mt-5 max-w-3xl text-sm leading-7 text-white/55 sm:text-base sm:leading-8">
                {project.excerpt}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3 text-xs text-white/40">
              {publishedDate && (
                <span className="inline-flex items-center gap-2">
                  <CalendarDays size={14} /> {publishedDate}
                </span>
              )}
              {!!project.techStack?.length && (
                <span className="inline-flex items-center gap-2">
                  <Code2 size={14} /> {project.techStack.length} technologies
                </span>
              )}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-[#06130d] transition hover:-translate-y-0.5 hover:brightness-95"
                >
                  Live preview <ExternalLink size={16} />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.035] px-5 py-3 text-sm font-semibold text-white transition hover:border-accent/40 hover:text-accent"
                >
                  <SiGithub size={16} /> Source code <ArrowUpRight size={15} />
                </a>
              )}
            </div>
          </div>
        </header>

        {project.coverImage?.url && (
          <div className="group relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] sm:mt-8">
            <Image
              src={project.coverImage.url}
              alt={project.coverImage.alt || project.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1152px"
              className="object-contain"
            />
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-12">
          <section className="min-w-0">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-7 w-1 rounded-full bg-accent" />
              <h2 className="text-xl font-bold sm:text-2xl">About this project</h2>
            </div>
            <div
              className="tiptap project-content blog-content max-w-none break-words text-sm leading-7 text-white/70 sm:text-base sm:leading-8 [&_h1]:text-white [&_h2]:text-white [&_h3]:text-white [&_strong]:text-white [&_li::marker]:text-accent"
              dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(project.description || "") }}
            />
          </section>

          {!!project.techStack?.length && (
            <aside className="h-fit rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <Code2 size={17} className="text-accent" />
                <h2 className="font-semibold text-white">Built with</h2>
              </div>
              <ul className="mt-5 flex flex-wrap gap-2 lg:flex-col">
                {project.techStack.map((tech) => (
                  <li key={tech} className="rounded-lg border border-white/[0.08] bg-black/15 px-3 py-2 text-sm text-white/65 lg:w-full">
                    {tech}
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>

        <footer className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-white">Want to explore more?</p>
            <p className="mt-1 text-xs text-white/45">Discover more projects from my portfolio.</p>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent transition hover:gap-3"
          >
            Browse all projects <ArrowUpRight size={16} />
          </Link>
        </footer>
      </article>
    </main>
  );
}
