"use client";

import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  Save,
  X,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Image as ImageIcon,
  Link as LinkIcon,
  Quote,
  Undo,
  Redo,
} from "lucide-react";
import { uploadToCloudinary } from "../../../lib/uploadToCloudinary";
import Image from "next/image";
import {
  ResponsiveButton as Button,
  ResponsiveInput as Input,
  ResponsiveCheckbox as Checkbox,
} from "@/components/ResponsiveGlisse";

const initialState = {
  title: "",
  slug: "",
  category: "Project",
  excerpt: "",
  description: "",
  seoTitle: "",
  seoDescription: "",
  seoKeywords: "",
  techStack: "",
  imageUrl: "",
  imagePublicId: "",
  imageAlt: "",
  liveUrl: "",
  githubUrl: "",
  status: "draft",
  featured: false,
  sendNotification: false,
};

export default function ProjectForm({ projectId }) {
  const router = useRouter();
  const isEditing = Boolean(projectId);
  const [form, setForm] = useState(initialState);
  const [initialDescription, setInitialDescription] = useState("");
  const editorImageInputRef = useRef(null);
  const coverImageInputRef = useRef(null);
  const pendingProjectAssetsRef = useRef([]);
  const [uploadingEditorImage, setUploadingEditorImage] = useState(false);
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      ImageExtension,
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: { class: "text-[var(--accent)] underline" },
      }),
    ],
    content: { type: "doc", content: [{ type: "paragraph" }] },
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "tiptap min-h-[300px] w-full bg-zinc-950 p-4 text-white outline-none prose prose-invert max-w-none",
      },
    },
  });
  const [slugEdited, setSlugEdited] = useState(false);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!projectId) return;

    async function loadProject() {
      try {
        const response = await fetch(`/api/admin/projects/${projectId}`, {
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.message || "Failed to load project");
        const item = data.project;
        setForm({
          title: item.title || "",
          slug: item.slug || "",
          category: item.category || "Project",
          excerpt:
            item.excerpt ||
            (item.description || "")
              .replace(/<[^>]*>/g, " ")
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, 300),
          description: item.description || "",
          seoTitle: item.seoTitle || "",
          seoDescription: item.seoDescription || "",
          seoKeywords: Array.isArray(item.seoKeywords)
            ? item.seoKeywords.join(", ")
            : "",
          techStack: (item.techStack || []).join(", "),
          imageUrl: item.coverImage?.url || "",
          imagePublicId: item.coverImage?.publicId || "",
          imageAlt: item.coverImage?.alt || "",
          liveUrl: item.liveUrl || "",
          githubUrl: item.githubUrl || "",
          status: item.status || "draft",
          featured: Boolean(item.featured),
          sendNotification: false,
        });
        setInitialDescription(item.description || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProject();
  }, [projectId]);

  useEffect(() => {
    if (!editor || loading) return;
    const saved = initialDescription || "";
    const content = /<\/?[a-z][\s\S]*>/i.test(saved)
      ? saved
      : `<p>${saved.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`;
    editor.commands.setContent(content);
  }, [editor, loading, initialDescription]);

  function slugify(value) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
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
      ...(name === "title" && !slugEdited ? { slug: slugify(value) } : {}),
    }));
  }

  async function cleanupProjectAsset(publicId) {
    if (!publicId || !publicId.startsWith("portfolio-projects/")) return;
    try {
      await fetch("/api/admin/projects/uploads/cleanup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId }),
        keepalive: true,
      });
    } catch (cleanupError) {
      console.error("Pending project image cleanup failed:", cleanupError);
    }
  }

  async function cleanupPendingProjectAssets(keepUrls = []) {
    const keep = new Set(keepUrls.filter(Boolean));
    const pending = pendingProjectAssetsRef.current;
    const retained = pending.filter((asset) => keep.has(asset.url));
    const unused = pending.filter((asset) => !keep.has(asset.url));
    pendingProjectAssetsRef.current = retained;
    await Promise.all(unused.map((asset) => cleanupProjectAsset(asset.publicId)));
  }

  async function discardPendingProjectAssets() {
    const pending = pendingProjectAssetsRef.current;
    pendingProjectAssetsRef.current = [];
    await Promise.all(pending.map((asset) => cleanupProjectAsset(asset.publicId)));
  }

  useEffect(() => {
    function cleanupOnPageExit() {
      const pending = pendingProjectAssetsRef.current;
      pendingProjectAssetsRef.current = [];
      pending.forEach((asset) => {
        if (!asset.publicId?.startsWith("portfolio-projects/")) return;
        fetch("/api/admin/projects/uploads/cleanup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ publicId: asset.publicId }),
          keepalive: true,
        }).catch(() => {});
      });
    }

    window.addEventListener("pagehide", cleanupOnPageExit);
    return () => window.removeEventListener("pagehide", cleanupOnPageExit);
  }, []);

  async function handleEditorImageUpload(event) {
    const file = event.target.files?.[0];
    if (!file || !editor) return;
    setUploadingEditorImage(true);
    setError("");
    try {
      const uploaded = await uploadToCloudinary(
        file,
        "/api/admin/projects/uploads/signature",
      );
      pendingProjectAssetsRef.current.push({ url: uploaded.url, publicId: uploaded.publicId });
      editor
        .chain()
        .focus()
        .setImage({ src: uploaded.url, alt: file.name })
        .run();
    } catch (err) {
      setError(err.message || "Editor image upload failed.");
    } finally {
      setUploadingEditorImage(false);
      event.target.value = "";
    }
  }

  function insertLink() {
    if (!editor) return;
    const value = window.prompt("Enter link URL:");
    if (!value) return;
    try {
      const url = new URL(value);
      if (!["http:", "https:"].includes(url.protocol))
        throw new Error("Invalid protocol");
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: url.href })
        .run();
    } catch {
      setError("Please enter a valid HTTP or HTTPS URL.");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    if (!editor) {
      setError("Editor is not ready.");
      setSaving(false);
      return;
    }
    if (form.excerpt.trim().length < 10) {
      setError("Please write an excerpt with at least 10 characters.");
      setSaving(false);
      return;
    }

    const descriptionText = editor.getText().trim();
    const hasDescriptionImage = editor
      .getJSON()
      .content?.some((node) => node.type === "image");
    if (descriptionText.length < 10 && !hasDescriptionImage) {
      setError(
        "Please write at least 10 characters for the project description.",
      );
      setSaving(false);
      return;
    }

    const payload = {
      title: form.title,
      slug: form.slug,
      category: form.category || "Project",
      excerpt: form.excerpt.trim(),
      description: editor.getHTML(),
      seoTitle: form.seoTitle.trim(),
      seoDescription: form.seoDescription.trim(),
      seoKeywords: form.seoKeywords
        .split(",")
        .map((keyword) => keyword.trim())
        .filter(Boolean),
      techStack: form.techStack
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      coverImage: {
        url: form.imageUrl.trim(),
        publicId: form.imagePublicId.trim(),
        alt: form.imageAlt.trim(),
      },
      liveUrl: form.liveUrl.trim(),
      githubUrl: form.githubUrl.trim(),
      status: form.status,
      featured: form.featured,
      sendNotification: form.sendNotification,
    };

    const pendingUrlsToKeep = [form.imageUrl.trim(), ...Array.from(editor.getJSON().content || []).flatMap((node) => node.type === "image" ? [node.attrs?.src] : [])];
    await cleanupPendingProjectAssets(pendingUrlsToKeep);

    try {
      const response = await fetch(
        isEditing ? `/api/admin/projects/${projectId}` : "/api/admin/projects",
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        await discardPendingProjectAssets();
        throw new Error(data.message || "Could not save project");
      }
      pendingProjectAssetsRef.current = [];
      router.push("/admin/projects");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080D0B] text-zinc-400">
        <Loader2 className="mr-3 animate-spin" /> Loading project...
      </div>
    );
  }

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-[#080D0B] px-4 py-6 text-white sm:px-6 sm:py-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/admin/projects"
          className="mb-7 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
        >
          <ArrowLeft size={17} /> Back to Projects
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm text-[var(--accent)]">
            PROJECT MANAGEMENT
          </p>
          <h1 className="text-2xl font-bold sm:text-3xl">
            {isEditing ? "Edit Project" : "Create Project"}
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Add the details that will appear on your portfolio.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-6 md:p-8"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Project Title"
              name="title"
              value={form.title}
              onChange={updateField}
              required
              placeholder="My Awesome Project"
            />
            <Field
              label="Project Slug"
              name="slug"
              value={form.slug}
              onChange={updateField}
              placeholder="my-awesome-project"
            />
          </div>

          <div>
            <label
              htmlFor="excerpt"
              className="mb-2 block text-sm font-medium text-zinc-300"
            >
              Excerpt *
            </label>
            <textarea
              id="excerpt"
              name="excerpt"
              value={form.excerpt}
              onChange={updateField}
              required
              minLength={10}
              maxLength={300}
              rows={3}
              placeholder="A short summary of this project..."
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
            />
            <p className="mt-1 text-xs text-zinc-500">
              {form.excerpt.length}/300 characters
            </p>
          </div>

          <div className="border-t border-zinc-800 pt-6">
            <h2 className="mb-4 font-semibold">Project Cover Image</h2>
            <input
              ref={coverImageInputRef}
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                try {
                  setUploading(true);
                  setError("");
                  const uploaded = await uploadToCloudinary(
                    file,
                    "/api/admin/projects/uploads/signature",
                  );
                  pendingProjectAssetsRef.current.push({ url: uploaded.url, publicId: uploaded.publicId });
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
              className="hidden"
            />
            {form.imageUrl ? (
              <div className="relative mt-4">
                <Image
                  src={form.imageUrl}
                  alt={form.imageAlt || "Project cover preview"}
                  width={1200}
                  height={800}
                  className="max-h-64 w-full rounded-xl border border-zinc-700 object-contain"
                />
                <Button
                  type="button"
                  onClick={async () => {
                    const currentPublicId = pendingProjectAssetsRef.current.find((asset) => asset.url === form.imageUrl)?.publicId;
                    if (currentPublicId) {
                      pendingProjectAssetsRef.current = pendingProjectAssetsRef.current.filter((asset) => asset.publicId !== currentPublicId);
                      await cleanupProjectAsset(currentPublicId);
                    }
                    setForm((previous) => ({
                      ...previous,
                      imageUrl: "",
                      imagePublicId: "",
                    }));
                  }}
                  className="absolute right-3 top-3 rounded-lg bg-black/80 p-2 text-white hover:bg-red-600"
                  aria-label="Remove image"
                >
                  <X size={16} />
                </Button>
                <Button
                  type="button"
                  onClick={() => coverImageInputRef.current?.click()}
                  disabled={uploading}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2 text-sm transition hover:border-[var(--accent)] disabled:opacity-50"
                >
                  <ImageIcon size={16} /> Change Image
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                onClick={() => coverImageInputRef.current?.click()}
                disabled={uploading}
                className="flex min-h-48 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-700 bg-zinc-950 p-6 text-center transition hover:border-[var(--accent)] disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <Loader2
                      size={32}
                      className="mb-3 animate-spin text-[var(--accent)]"
                    />
                    <span className="text-sm text-zinc-300">
                      Uploading image...
                    </span>
                  </>
                ) : (
                  <>
                    <ImageIcon
                      size={32}
                      className="mb-3 text-[var(--accent)]"
                    />
                    <span className="font-medium">
                      Click to upload project cover
                    </span>
                    <span className="mt-2 text-xs text-zinc-500">
                      PNG, JPG, WEBP (Maximum 5 MB)
                    </span>
                  </>
                )}
              </Button>
            )}
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field
                label="Image URL (or paste external URL)"
                name="imageUrl"
                value={form.imageUrl}
                onChange={updateField}
                placeholder="https://..."
              />
              <Field
                label="Image Alt Text"
                name="imageAlt"
                value={form.imageAlt}
                onChange={updateField}
                placeholder="Screenshot of the project"
              />
            </div>
          </div>

          <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 sm:p-6">
            <div>
              <h2 className="text-lg font-semibold">Project Description *</h2>
              <p className="mt-1 text-xs text-zinc-500">
                Use the toolbar to format your project details.
              </p>
            </div>
            <input
              ref={editorImageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleEditorImageUpload}
            />
            <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-4">
              <ToolbarButton
                label="Bold"
                active={editor?.isActive("bold")}
                disabled={!editor}
                onClick={() => editor?.chain().focus().toggleBold().run()}
              >
                <Bold size={17} />
              </ToolbarButton>
              <ToolbarButton
                label="Italic"
                active={editor?.isActive("italic")}
                disabled={!editor}
                onClick={() => editor?.chain().focus().toggleItalic().run()}
              >
                <Italic size={17} />
              </ToolbarButton>
              <ToolbarButton
                label="Underline"
                active={editor?.isActive("underline")}
                disabled={!editor}
                onClick={() => editor?.chain().focus().toggleUnderline().run()}
              >
                <UnderlineIcon size={17} />
              </ToolbarButton>
              <ToolbarButton
                label="Heading 1"
                active={editor?.isActive("heading", { level: 1 })}
                disabled={!editor}
                onClick={() =>
                  editor?.chain().focus().toggleHeading({ level: 1 }).run()
                }
              >
                <Heading1 size={17} />
              </ToolbarButton>
              <ToolbarButton
                label="Heading 2"
                active={editor?.isActive("heading", { level: 2 })}
                disabled={!editor}
                onClick={() =>
                  editor?.chain().focus().toggleHeading({ level: 2 }).run()
                }
              >
                <Heading2 size={17} />
              </ToolbarButton>
              <ToolbarButton
                label="Bullet List"
                active={editor?.isActive("bulletList")}
                disabled={!editor}
                onClick={() => editor?.chain().focus().toggleBulletList().run()}
              >
                <List size={17} />
              </ToolbarButton>
              <ToolbarButton
                label="Numbered List"
                active={editor?.isActive("orderedList")}
                disabled={!editor}
                onClick={() =>
                  editor?.chain().focus().toggleOrderedList().run()
                }
              >
                <ListOrdered size={17} />
              </ToolbarButton>
              <ToolbarButton
                label="Blockquote"
                active={editor?.isActive("blockquote")}
                disabled={!editor}
                onClick={() => editor?.chain().focus().toggleBlockquote().run()}
              >
                <Quote size={17} />
              </ToolbarButton>
              <ToolbarButton
                label="Insert Link"
                disabled={!editor}
                onClick={insertLink}
              >
                <LinkIcon size={17} />
              </ToolbarButton>
              <ToolbarButton
                label="Upload Image"
                disabled={!editor || uploadingEditorImage}
                onClick={() => editorImageInputRef.current?.click()}
              >
                {uploadingEditorImage ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <ImageIcon size={17} />
                )}
              </ToolbarButton>
              <ToolbarButton
                label="Undo"
                disabled={!editor}
                onClick={() => editor?.chain().focus().undo().run()}
              >
                <Undo size={17} />
              </ToolbarButton>
              <ToolbarButton
                label="Redo"
                disabled={!editor}
                onClick={() => editor?.chain().focus().redo().run()}
              >
                <Redo size={17} />
              </ToolbarButton>
            </div>
            <div className="overflow-hidden rounded-lg border border-zinc-800">
              <EditorContent editor={editor} />
            </div>
            {uploadingEditorImage && (
              <p className="text-sm text-[var(--accent)]">
                Uploading image to Cloudinary...
              </p>
            )}
          </section>

          <section className="space-y-5 border-t border-zinc-800 pt-6">
            <div>
              <h2 className="text-lg font-semibold">SEO Settings</h2>
              <p className="mt-1 text-xs text-zinc-500">
                Optional metadata used by search engines and social previews.
              </p>
            </div>
            <Field
              label="SEO Title"
              name="seoTitle"
              value={form.seoTitle}
              onChange={updateField}
              maxLength={180}
              placeholder="SEO-friendly project title"
            />
            <div>
              <label
                htmlFor="seoDescription"
                className="mb-2 block text-sm font-medium text-zinc-300"
              >
                SEO Description
              </label>
              <textarea
                id="seoDescription"
                name="seoDescription"
                value={form.seoDescription}
                onChange={updateField}
                maxLength={320}
                rows={3}
                placeholder="Describe this project for search results..."
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
              />
              <p className="mt-1 text-xs text-zinc-500">
                {form.seoDescription.length}/320 characters
              </p>
            </div>
            <div>
              <label
                htmlFor="seoKeywords"
                className="mb-2 block text-sm font-medium text-zinc-300"
              >
                SEO Keywords
              </label>
              <Input
                id="seoKeywords"
                name="seoKeywords"
                value={form.seoKeywords}
                onChange={updateField}
                placeholder="Next.js, web development, portfolio"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
              />
              <p className="mt-1 text-xs text-zinc-500">
                Separate keywords with commas.
              </p>
            </div>
          </section>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Technology Used (comma separated)"
              name="techStack"
              value={form.techStack}
              onChange={updateField}
              placeholder="Next.js, MongoDB, Tailwind CSS"
            />
          </div>

          <div className="grid gap-5 border-t border-zinc-800 pt-6 sm:grid-cols-2">
            <Field
              label="Live Project URL"
              name="liveUrl"
              value={form.liveUrl}
              onChange={updateField}
              placeholder="https://example.com"
            />
            <Field
              label="GitHub Repository URL"
              name="githubUrl"
              value={form.githubUrl}
              onChange={updateField}
              placeholder="https://github.com/..."
            />
          </div>

          <div className="flex flex-col gap-4 border-t border-zinc-800 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Publication Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={updateField}
                className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <label className="flex items-center gap-3 text-sm text-zinc-300">
              <Checkbox
                type="checkbox"
                name="featured"
                checked={form.featured}
                onChange={updateField}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Mark as featured project
            </label>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--accent)]/20 bg-[var(--accent)]/[0.04] p-4 text-sm text-zinc-200">
            <Checkbox
              type="checkbox"
              name="sendNotification"
              checked={form.sendNotification}
              onChange={updateField}
              className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
            />
            <span>
              <span className="block font-medium">
                Send push notification to subscribers
              </span>
              <span className="mt-1 block text-xs leading-5 text-zinc-400">
                Only sends when this project is published. Leave unchecked to
                publish silently.
              </span>
            </span>
          </label>

          <div className="flex flex-col-reverse gap-3 border-t border-zinc-800 pt-6 sm:flex-row sm:justify-end">
            <Link
              href="/admin/projects"
              onClick={() => { void discardPendingProjectAssets(); }}
              className="rounded-xl border border-zinc-700 px-5 py-3 text-center text-sm font-semibold transition hover:bg-zinc-800"
            >
              Cancel
            </Link>
            <Button
              type="submit"
              disabled={saving || uploading || uploadingEditorImage || !editor}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold transition hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {saving
                ? "Saving..."
                : isEditing
                  ? "Update Project"
                  : "Create Project"}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}

function ToolbarButton({
  children,
  onClick,
  active = false,
  disabled = false,
  label,
}) {
  return (
    <Button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`rounded-lg border p-2 transition disabled:cursor-not-allowed disabled:opacity-40 ${active ? "border-[var(--accent)] text-[var(--accent)]" : "border-zinc-700 text-zinc-300 hover:border-[var(--accent)] hover:text-[var(--accent)]"}`}
    >
      {children}
    </Button>
  );
}

function Field({ label, ...props }) {
  return (
    <div>
      <label
        htmlFor={props.name}
        className="mb-2 block text-sm font-medium text-zinc-300"
      >
        {label}
      </label>
      <Input
        id={props.name}
        {...props}
        className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
      />
    </div>
  );
}
