"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus, Search, Edit3, Trash2, FolderKanban, Eye,
  RefreshCw, Loader2, Star,
} from "lucide-react";

export default function ProjectsClient() {
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState("");
  const [error, setError] = useState("");
  const [updatingFeatured, setUpdatingFeatured] = useState("");

  async function fetchProjects() {
    try {
      const response = await fetch("/api/admin/projects", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to load projects");
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    fetch("/api/admin/projects", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to load projects");
        return data.projects || [];
      })
      .then((items) => {
        if (!cancelled) setProjects(items);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function toggleFeatured(project) {
    const featuredCount = projects.filter((item) => item.featured).length;
    if (!project.featured && featuredCount >= 1) {
      alert("Only one project can be featured on the homepage. Turn off the currently selected project first.");
      return;
    }

    try {
      setUpdatingFeatured(project._id);
      const response = await fetch(`/api/admin/projects/${project._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: !project.featured }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to update homepage selection");
      setProjects((previous) => previous.map((item) =>
        item._id === project._id ? { ...item, featured: !project.featured } : item
      ));
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingFeatured("");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    try {
      setDeleting(id);
      const response = await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to delete project");
      setProjects((previous) => previous.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.message);
    } finally {
      setDeleting("");
    }
  }

  const filtered = projects.filter((project) => {
    const query = search.toLowerCase();
    return project.title?.toLowerCase().includes(query)
      || project.category?.toLowerCase().includes(query)
      || project.slug?.toLowerCase().includes(query);
  });

  const published = projects.filter((item) => item.status === "published").length;
  const drafts = projects.filter((item) => item.status === "draft").length;

  return (
    <main className="min-h-screen bg-[#080D0B] px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm text-[var(--accent)]">PORTFOLIO MANAGEMENT</p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Projects</h1>
            <p className="mt-2 text-sm text-zinc-400">Manage your portfolio projects.</p>
          </div>
          <Link href="/admin/projects/new" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold transition hover:bg-[var(--accent-hover)] sm:w-auto sm:px-5">
            <Plus size={18} /> Add New Project
          </Link>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard title="Total Projects" value={projects.length} icon={<FolderKanban size={20} />} />
          <StatCard title="Published" value={published} icon={<Eye size={20} />} />
          <StatCard title="Drafts" value={drafts} icon={<Edit3 size={20} />} />
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search projects by title, slug or category..." className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[var(--accent)]" />
          </div>
          <button onClick={() => { setLoading(true); setError(""); fetchProjects(); }} disabled={loading} className="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-3 text-sm hover:bg-zinc-800 disabled:opacity-50">
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {error && <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">{error}</div>}

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm">
          <span className="text-zinc-300">Featured homepage project</span>
          <span className={projects.filter((item) => item.featured).length >= 1 ? "font-semibold text-amber-400" : "font-semibold text-[var(--accent)]"}>
            {projects.filter((item) => item.featured).length}/1 selected
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60">
          <div className="border-b border-zinc-800 px-5 py-4">
            <h2 className="font-semibold">All Projects</h2>
            <p className="mt-1 text-xs text-zinc-500">{filtered.length} projects found</p>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center gap-3 text-zinc-400"><Loader2 className="animate-spin" size={22} /> Loading projects...</div>
          ) : filtered.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <FolderKanban size={38} className="mb-4 text-zinc-600" />
              <h3 className="font-semibold">{search ? "No matching projects" : "No projects yet"}</h3>
              <p className="mt-2 text-sm text-zinc-500">{search ? "Try another search keyword." : "Add your first project to get started."}</p>
              {!search && <Link href="/admin/projects/new" className="mt-5 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold hover:bg-[var(--accent-hover)]">Add Project</Link>}
            </div>
          ) : (
            <div className="max-w-full overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[800px] text-left">
                <thead className="bg-zinc-950/60 text-xs uppercase tracking-wider text-zinc-500">
                  <tr><th className="px-5 py-4">Project</th><th className="px-5 py-4">Category</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Featured</th><th className="px-5 py-4">Updated</th><th className="px-5 py-4 text-right">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {filtered.map((project) => (
                    <tr key={project._id} className="transition hover:bg-zinc-800/40">
                      <td className="px-5 py-4"><p className="font-medium">{project.title}</p><p className="mt-1 max-w-sm truncate text-xs text-zinc-500">/{project.slug}</p></td>
                      <td className="px-5 py-4"><span className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs text-zinc-300">{project.category}</span></td>
                      <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-medium ${project.status === "published" ? "bg-green-500/10 text-green-400" : "bg-yellow-500/10 text-yellow-400"}`}>{project.status}</span></td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => toggleFeatured(project)}
                          disabled={updatingFeatured === project._id || (!project.featured && projects.some((item) => item.featured))}
                          title={project.featured ? "Remove from homepage" : "Show on homepage"}
                          className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs transition hover:border-amber-400/50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {updatingFeatured === project._id ? <Loader2 size={14} className="animate-spin" /> : <Star size={14} className={project.featured ? "fill-amber-400 text-amber-400" : "text-zinc-500"} />}
                          {project.featured ? "Selected" : "Select"}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-xs text-zinc-400">{project.updatedAt ? new Date(project.updatedAt).toLocaleDateString() : "—"}</td>
                      <td className="px-5 py-4"><div className="flex justify-end gap-2">
                        <button onClick={() => router.push(`/admin/projects/${project._id}/edit`)} title="Edit project" className="rounded-lg border border-zinc-700 p-2 text-[var(--accent)] transition hover:bg-[var(--accent-hover)]/10"><Edit3 size={16} /></button>
                        <button onClick={() => handleDelete(project._id)} disabled={deleting === project._id} title="Delete project" className="rounded-lg border border-zinc-700 p-2 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50">{deleting === project._id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}</button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function StatCard({ title, value, icon }) {
  return <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5"><div className="mb-4 flex items-center justify-between"><p className="text-sm text-zinc-400">{title}</p><span className="rounded-lg p-2 text-[var(--accent)]">{icon}</span></div><p className="text-3xl font-bold">{value}</p></div>;
}
