"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Save, X } from "lucide-react";
import { uploadToCloudinary } from "../../../lib/uploadToCloudinary";
import Image from "next/image";

const initialState = {
  title: "",
  slug: "",
  category: "",
  description: "",
  techStack: "",
  imageUrl: "",
  imagePublicId: "",
  imageAlt: "",
  liveUrl: "",
  githubUrl: "",
  status: "draft",
  featured: false,
};

export default function ProjectForm({ projectId }) {
  const router = useRouter();
  const isEditing = Boolean(projectId);
  const [form, setForm] = useState(initialState);
  const [slugEdited, setSlugEdited] = useState(false);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!projectId) return;

    async function loadProject() {
      try {
        const response = await fetch(`/api/admin/projects/${projectId}`, { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to load project");
        const item = data.project;
        setForm({
          title: item.title || "",
          slug: item.slug || "",
          category: item.category || "",
          description: item.description || "",
          techStack: (item.techStack || []).join(", "),
          imageUrl: item.coverImage?.url || "",
          imagePublicId: item.coverImage?.publicId || "",
          imageAlt: item.coverImage?.alt || "",
          liveUrl: item.liveUrl || "",
          githubUrl: item.githubUrl || "",
          status: item.status || "draft",
          featured: Boolean(item.featured),
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProject();
  }, [projectId]);

  function slugify(value) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\\s-]/g, "")
      .replace(/\\s+/g, "-")
      .replace(/-+/g, "-");
  }

  function updateField(event) {
    const { name, value, type, checked } = event.target;

    if (name === "slug") {
      setSlugEdited(true);
    }

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "title" && !slugEdited
        ? { slug: slugify(value) }
        : {}),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      title: form.title,
      slug: form.slug,
      category: form.category,
      description: form.description,
      techStack: form.techStack.split(",").map((item) => item.trim()).filter(Boolean),
      coverImage: {
        url: form.imageUrl.trim(),
        publicId: form.imagePublicId.trim(),
        alt: form.imageAlt.trim(),
      },
      liveUrl: form.liveUrl.trim(),
      githubUrl: form.githubUrl.trim(),
      status: form.status,
      featured: form.featured,
    };

    try {
      const response = await fetch(
        isEditing ? `/api/admin/projects/${projectId}` : "/api/admin/projects",
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save project");
      router.push("/admin/projects");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-[#080D0B] text-zinc-400"><Loader2 className="mr-3 animate-spin" /> Loading project...</div>;
  }

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-[#080D0B] px-4 py-6 text-white sm:px-6 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/admin/projects" className="mb-7 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white">
          <ArrowLeft size={17} /> Back to Projects
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm text-[var(--accent)]">PROJECT MANAGEMENT</p>
          <h1 className="text-2xl font-bold sm:text-3xl">{isEditing ? "Edit Project" : "Create Project"}</h1>
          <p className="mt-2 text-sm text-zinc-400">Add the details that will appear on your portfolio.</p>
        </div>

        {error && <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-6 md:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Project Title" name="title" value={form.title} onChange={updateField} required placeholder="My Awesome Project" />
            <Field label="Project Slug" name="slug" value={form.slug} onChange={updateField} placeholder="my-awesome-project" />
            <Field label="Category" name="category" value={form.category} onChange={updateField} required placeholder="Web Application" />
            <Field label="Tech Stack (comma separated)" name="techStack" value={form.techStack} onChange={updateField} placeholder="Next.js, MongoDB, Tailwind CSS" />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-300">Description</label>
            <textarea name="description" value={form.description} onChange={updateField} required minLength={10} maxLength={2000} rows={5} placeholder="Describe your project..." className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]" />
          </div>

          <div className="border-t border-zinc-800 pt-6">
            <h2 className="mb-4 font-semibold">Project Cover Image</h2>
            <label className="mb-2 block text-sm font-medium text-zinc-300">Upload image (max 5 MB)</label>
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                try {
                  setUploading(true);
                  setError("");
                  const uploaded = await uploadToCloudinary(file, "/api/admin/projects/uploads/signature");
                  setForm((previous) => ({
                    ...previous,
                    imageUrl: uploaded.url,
                    imagePublicId: uploaded.publicId,
                    imageAlt: previous.imageAlt || previous.title,
                  }));
                } catch (err) {
                  setError(err.message);
                } finally {
                  setUploading(false);
                  event.target.value = "";
                }
              }}
              className="block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-300 file:mr-4 file:rounded-lg file:border-0 file:bg-[var(--accent)] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
            />
            {uploading && <p className="mt-2 text-sm text-[var(--accent)]">Uploading image...</p>}
            {form.imageUrl && (
              <div className="relative mt-4">
                <Image
                  src={form.imageUrl}
                  alt={form.imageAlt || "Project cover preview"}
                  width={1200}
                  height={800}
                  className="max-h-64 w-full rounded-xl border border-zinc-700 object-contain"
                />
                <button type="button" onClick={() => setForm((previous) => ({ ...previous, imageUrl: "", imagePublicId: "" }))} className="absolute right-3 top-3 rounded-lg bg-black/80 p-2 text-white hover:bg-red-600" aria-label="Remove image"><X size={16} /></button>
              </div>
            )}
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Image URL (or paste external URL)" name="imageUrl" value={form.imageUrl} onChange={updateField} placeholder="https://..." />
              <Field label="Image Alt Text" name="imageAlt" value={form.imageAlt} onChange={updateField} placeholder="Screenshot of the project" />
            </div>
          </div>

          <div className="grid gap-5 border-t border-zinc-800 pt-6 sm:grid-cols-2">
            <Field label="Live Project URL" name="liveUrl" value={form.liveUrl} onChange={updateField} placeholder="https://example.com" />
            <Field label="GitHub Repository URL" name="githubUrl" value={form.githubUrl} onChange={updateField} placeholder="https://github.com/..." />
          </div>

          <div className="flex flex-col gap-4 border-t border-zinc-800 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">Publication Status</label>
              <select name="status" value={form.status} onChange={updateField} className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-[var(--accent)]">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <label className="flex items-center gap-3 text-sm text-zinc-300">
              <input type="checkbox" name="featured" checked={form.featured} onChange={updateField} className="h-4 w-4 accent-[var(--accent)]" />
              Mark as featured project
            </label>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-zinc-800 pt-6 sm:flex-row sm:justify-end">
            <Link href="/admin/projects" className="rounded-xl border border-zinc-700 px-5 py-3 text-center text-sm font-semibold transition hover:bg-zinc-800">Cancel</Link>
            <button type="submit" disabled={saving || uploading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold transition hover:bg-[var(--accent-hover)] disabled:opacity-50">
              {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
              {saving ? "Saving..." : isEditing ? "Update Project" : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

function Field({ label, ...props }) {
  return (
    <div>
      <label htmlFor={props.name} className="mb-2 block text-sm font-medium text-zinc-300">{label}</label>
      <input id={props.name} {...props} className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]" />
    </div>
  );
}
