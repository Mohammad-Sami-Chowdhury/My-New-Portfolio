"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight, Github, Loader2 } from "lucide-react";

export default function ProjectDetailsPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;

    async function loadProject() {
      try {
        const response = await fetch(`/api/projects/${encodeURIComponent(slug)}`, { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Project not found");
        setProject(data.project);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProject();
  }, [slug]);

  if (loading) {
    return <main className="flex min-h-[70vh] items-center justify-center text-white/70"><Loader2 className="mr-3 animate-spin" /> Loading project...</main>;
  }

  if (error || !project) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center text-white">
        <h1 className="text-3xl font-bold">Project not found</h1>
        <p className="mt-3 text-white/60">{error || "This project may be unavailable."}</p>
        <Link href="/projects" className="mt-6 rounded-xl bg-accent px-5 py-3 font-semibold text-primary">Back to Projects</Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full overflow-x-clip px-4 py-8 text-white sm:px-6 sm:py-12 lg:px-8">
      <article className="mx-auto max-w-5xl">
        <Link href="/projects" className="mb-8 inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-accent">
          <ArrowLeft size={17} /> Back to Projects
        </Link>

        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-accent">{project.category}</p>
        <h1 className="max-w-4xl break-words text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">{project.title}</h1>
        {project.excerpt && <p className="mt-5 max-w-3xl text-base leading-7 text-white/60 sm:text-lg">{project.excerpt}</p>}

        {project.coverImage?.url && (
          <div className="relative mt-8 h-[260px] w-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 sm:mt-10 sm:h-[380px] md:h-[480px]">
            <Image
              src={project.coverImage.url}
              alt={project.coverImage.alt || project.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-contain"
            />
          </div>
        )}

        <div className="tiptap project-content blog-content mt-8 max-w-3xl break-words text-sm leading-7 text-white/70 sm:mt-10 sm:text-base sm:leading-8" dangerouslySetInnerHTML={{ __html: project.description || "" }} />

        {!!project.techStack?.length && (
          <section className="mt-10">
            <h2 className="mb-4 text-xl font-semibold">Technologies Used</h2>
            <ul className="flex flex-wrap gap-3">
              {project.techStack.map((tech) => (
                <li key={tech} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-accent">{tech}</li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-10 flex flex-wrap gap-4">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 font-semibold text-primary transition hover:opacity-90">
              Live Project <ArrowUpRight size={18} />
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 font-semibold transition hover:border-accent hover:text-accent">
              GitHub Repository <Github size={18} />
            </a>
          )}
        </div>
      </article>
    </main>
  );
}
