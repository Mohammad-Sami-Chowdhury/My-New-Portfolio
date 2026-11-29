"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import NextImage from "next/image";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";

import {
    Sparkles,
    ArrowLeft,
    Save,
    Loader2,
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
    X,
    Upload,
} from "lucide-react";

import { uploadToCloudinary } from "../../../../lib/uploadToCloudinary";
import { deleteBlogCover } from "../../../../lib/deleteBlogCover";

const slugify = (text) => {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
};

export default function NewPostForm() {
    const router = useRouter();

    const coverInputRef = useRef(null);
    const editorImageInputRef = useRef(null);

    const [saving, setSaving] = useState(false);
    const [aiTopic, setAiTopic] = useState("");
    const [aiStyle, setAiStyle] = useState("professional");
    const [aiLanguage, setAiLanguage] = useState("English");
    const [generating, setGenerating] = useState(false);
    const [uploadingCover, setUploadingCover] = useState(false);
    const [uploadingEditorImage, setUploadingEditorImage] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [slugEdited, setSlugEdited] = useState(false);

    const [coverImagePublicId, setCoverImagePublicId] = useState("");

    const [form, setForm] = useState({
        title: "",
        slug: "",
        excerpt: "",
        category: "",
        tags: "",
        coverImageUrl: "",
        coverImageAlt: "",
        status: "draft",
        featured: false,
        sendNotification: false,
        readingTime: 1,
        seoTitle: "",
        seoDescription: "",
        seoKeywords: "",
    });

    // Tiptap Editor
    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            Image,
            LinkExtension.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: "text-[var(--accent)] underline",
                },
            }),
        ],

        content: {
            type: "doc",
            content: [
                {
                    type: "paragraph",
                    content: [],
                },
            ],
        },

        immediatelyRender: false,

        editorProps: {
            attributes: {
                class:
                    "min-h-[350px] w-full bg-[#1C1C22] p-4 text-white outline-none prose prose-invert max-w-none",
            },
        },
    });

    // Generate a complete blog draft with Groq AI
    const handleAIGenerate = async (e) => {
        if (!aiTopic.trim()) {
            setError("Please enter a topic for your blog post.");
            return;
        }

        setGenerating(true);
        setError("");
        setSuccess("");

        try {
            const response = await fetch("/api/admin/ai/generate-blog", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    topic: aiTopic.trim(),
                    style: aiStyle,
                    language: aiLanguage,
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "AI blog generation failed.");
            }

            const generated = data.blog;

            setForm((prev) => ({
                ...prev,
                title: generated.title || prev.title,
                slug: generated.slug || slugify(generated.title || prev.title),
                excerpt: generated.excerpt || prev.excerpt,
                category: generated.category || prev.category,
                tags: Array.isArray(generated.tags)
                    ? generated.tags.join(", ")
                    : prev.tags,
                readingTime: Number(generated.readingTime) || 1,
                status: "draft",
                seoTitle: generated.seoTitle || "",
                seoDescription: generated.seoDescription || "",
                seoKeywords: Array.isArray(generated.seoKeywords) ? generated.seoKeywords.join(", ") : "",
            }));

            setSlugEdited(false);

            if (editor && generated.contentHtml) {
                editor.commands.setContent(generated.contentHtml);
            }

            // Generate a topic-matched cover image, then upload it to Cloudinary.
            try {
                const imageResponse = await fetch("/api/admin/ai/generate-cover", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        topic: aiTopic.trim(),
                        title: generated.title,
                        excerpt: generated.excerpt,
                    }),
                });

                const imageData = await imageResponse.json();

                if (!imageResponse.ok || !imageData.success || !imageData.imageBase64) {
                    throw new Error(imageData.message || "Cover image generation failed.");
                }

                const binary = atob(imageData.imageBase64);
                const bytes = new Uint8Array(binary.length);

                for (let i = 0; i < binary.length; i += 1) {
                    bytes[i] = binary.charCodeAt(i);
                }

                // Cloudflare FLUX returns JPEG; convert it to a real PNG before upload.
                const sourceBlob = new Blob([bytes], {
                    type: imageData.mimeType || "image/jpeg",
                });
                const bitmap = await createImageBitmap(sourceBlob);
                const canvas = document.createElement("canvas");

                canvas.width = bitmap.width;
                canvas.height = bitmap.height;

                const context = canvas.getContext("2d");

                if (!context) {
                    bitmap.close();
                    throw new Error("Could not prepare the PNG cover image.");
                }

                context.drawImage(bitmap, 0, 0);
                bitmap.close();

                const pngBlob = await new Promise((resolve, reject) => {
                    canvas.toBlob((blob) => {
                        if (blob) {
                            resolve(blob);
                        } else {
                            reject(new Error("PNG conversion failed."));
                        }
                    }, "image/png");
                });

                const imageFile = new File(
                    [pngBlob],
                    `${slugify(generated.title || aiTopic)}-cover.png`,
                    { type: "image/png" }
                );

                const uploadedImage = await uploadToCloudinary(imageFile);

                const previousPublicId = coverImagePublicId;
                if (previousPublicId && previousPublicId !== uploadedImage.publicId) {
                    try {
                        await deleteBlogCover(previousPublicId);
                    } catch (cleanupError) {
                        console.error("Previous AI cover cleanup failed:", cleanupError);
                    }
                }

                setForm((prev) => ({
                    ...prev,
                    coverImageUrl: uploadedImage.url,
                    coverImageAlt: `Cover image for ${generated.title || aiTopic}`,
                }));
                setCoverImagePublicId(uploadedImage.publicId);

                setSuccess("AI blog and cover image generated! Review everything before saving.");
            } catch (imageError) {
                console.error("AI cover generation error:", imageError);
                setSuccess("Blog content generated successfully, but the cover image could not be generated. You can upload one manually.");
                setError(imageError.message || "Cover image generation failed.");
            }
        } catch (err) {
            setError(err.message || "Unable to generate the blog post.");
        } finally {
            setGenerating(false);
        }
    };

    // Handle Form Input
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
            ...(name === "title" && !slugEdited
                ? { slug: slugify(value) }
                : {}),
        }));
    };

    // Handle Manual Slug Change
    const handleSlugChange = (e) => {
        setSlugEdited(true);

        setForm((prev) => ({
            ...prev,
            slug: slugify(e.target.value),
        }));
    };

    // Allow a cover image to be supplied through an external URL.
    const handleCoverUrlChange = (e) => {
        const value = e.target.value;
        const previousPublicId = coverImagePublicId;

        setForm((prev) => ({ ...prev, coverImageUrl: value }));
        if (previousPublicId) {
            setCoverImagePublicId("");
            deleteBlogCover(previousPublicId).catch((cleanupError) => {
                console.error("Previous cover cleanup failed:", cleanupError);
            });
        }
    };

    // Upload Cover Image
    const handleCoverUpload = async (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        setUploadingCover(true);
        setError("");
        setSuccess("");

        try {
            const result = await uploadToCloudinary(file);

            const previousPublicId = coverImagePublicId;
            if (previousPublicId && previousPublicId !== result.publicId) {
                try {
                    await deleteBlogCover(previousPublicId);
                } catch (cleanupError) {
                    console.error("Previous cover cleanup failed:", cleanupError);
                }
            }

            setForm((prev) => ({
                ...prev,
                coverImageUrl: result.url,
            }));

            setCoverImagePublicId(result.publicId);
        } catch (err) {
            setError(err.message || "Cover image upload failed.");
        } finally {
            setUploadingCover(false);
            e.target.value = "";
        }
    };

    // Remove Cover Image From Form
    const removeCoverImage = async () => {
        const previousPublicId = coverImagePublicId;

        setForm((prev) => ({
            ...prev,
            coverImageUrl: "",
        }));
        setCoverImagePublicId("");

        if (previousPublicId) {
            try {
                await deleteBlogCover(previousPublicId);
            } catch (cleanupError) {
                console.error("Cover image removal failed:", cleanupError);
                setError("Cover removed from the form, but Cloudinary cleanup failed. Please check the server logs.");
            }
        }
    };

    // Trigger Editor Image Upload
    const insertImage = () => {
        editorImageInputRef.current?.click();
    };

    // Upload Image Inside Tiptap Editor
    const handleEditorImageUpload = async (e) => {
        const file = e.target.files?.[0];

        if (!file || !editor) return;

        setUploadingEditorImage(true);
        setError("");

        try {
            const result = await uploadToCloudinary(file);

            editor
                .chain()
                .focus()
                .setImage({
                    src: result.url,
                    alt: file.name,
                })
                .run();
        } catch (err) {
            setError(err.message || "Editor image upload failed.");
        } finally {
            setUploadingEditorImage(false);
            e.target.value = "";
        }
    };

    // Insert Link
    const insertLink = () => {
        if (!editor) return;

        const url = window.prompt("Enter link URL:");

        if (!url) return;

        try {
            const parsedUrl = new URL(url);

            if (!["http:", "https:"].includes(parsedUrl.protocol)) {
                throw new Error("Only HTTP and HTTPS links are allowed.");
            }

            editor
                .chain()
                .focus()
                .extendMarkRange("link")
                .setLink({ href: parsedUrl.href })
                .run();
        } catch {
            setError("Please enter a valid HTTP or HTTPS URL.");
        }
    };

    // Submit Post
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!editor) {
            setError("Editor is not ready.");
            return;
        }

        if (!editor.getText().trim() && !editor.getJSON().content?.some(
            (node) => node.type === "image"
        )) {
            setError("Please write some post content.");
            return;
        }

        if (!form.coverImageUrl.trim()) {
            setError("Please upload a cover image or paste an image URL.");
            return;
        }

        try {
            const coverUrl = new URL(form.coverImageUrl.trim());
            if (!["http:", "https:"].includes(coverUrl.protocol)) {
                throw new Error();
            }
        } catch {
            setError("Please enter a valid HTTP or HTTPS image URL.");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const payload = {
                title: form.title.trim(),
                slug: form.slug.trim(),
                excerpt: form.excerpt.trim(),
                category: form.category.trim(),

                tags: form.tags
                    .split(",")
                    .map((tag) => tag.trim())
                    .filter(Boolean),

                coverImage: {
                    url: form.coverImageUrl.trim(),
                    publicId: coverImagePublicId,
                    alt: form.coverImageAlt.trim(),
                },

                content: editor.getJSON(),

                status: form.status,
                featured: form.featured,
                sendNotification: form.sendNotification,
                readingTime: Number(form.readingTime),

                seoTitle: form.seoTitle.trim(),
                seoDescription: form.seoDescription.trim(),
                seoKeywords: form.seoKeywords.split(",").map((keyword) => keyword.trim()).filter(Boolean),
            };

            const response = await fetch("/api/admin/posts", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (!response.ok) {
                const fieldErrors = data.errors?.fieldErrors
                    ? Object.entries(data.errors.fieldErrors)
                        .flatMap(([field, messages]) =>
                            (messages || []).map((message) => `${field}: ${message}`)
                        )
                    : [];
                const formErrors = data.errors?.formErrors || [];
                const details = [...fieldErrors, ...formErrors].join("\n");

                throw new Error(
                    [data.message || data.error || "Failed to create post.", details]
                        .filter(Boolean)
                        .join("\n")
                );
            }

            setSuccess("Post created successfully!");

            router.push("/admin/posts");
            router.refresh();
        } catch (err) {
            setError(err.message || "Something went wrong.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <main className="min-h-screen w-full overflow-x-clip bg-[#080D0B] px-4 py-6 text-white sm:px-6 sm:py-10">
            <div className="mx-auto max-w-5xl">

                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/admin/posts"
                        className="mb-4 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[var(--accent)]"
                    >
                        <ArrowLeft size={16} />
                        Back to Posts
                    </Link>

                    <h1 className="text-2xl font-bold sm:text-3xl">
                        Create New{" "}
                        <span className="text-[var(--accent)]">Post</span>
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Write and publish a new blog article.
                    </p>
                </div>

                {/* Messages */}
                {error && (
                    <div className="mb-5 flex items-start justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                        <span>{error}</span>

                        <button
                            type="button"
                            onClick={() => setError("")}
                            aria-label="Dismiss error"
                        >
                            <X size={17} />
                        </button>
                    </div>
                )}

                {success && (
                    <div className="mb-5 rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* Hidden Editor Image Input */}
                    <input
                        ref={editorImageInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleEditorImageUpload}
                        className="hidden"
                    />

                    {/* AI Blog Generator */}
                    <section className="space-y-5 rounded-xl border border-[var(--accent)] bg-gradient-to-br from-[var(--accent)]/[0.07] to-[#171717] p-4 sm:p-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--accent)]">
                                <Sparkles size={22} />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold">
                                    AI Blog <span className="text-[var(--accent)]">Generator</span>
                                </h2>
                                <p className="mt-1 text-sm text-gray-400">
                                    Generate a complete blog draft and matching cover image with AI.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Blog Topic *
                                </label>
                                <textarea
                                    value={aiTopic}
                                    onChange={(e) => setAiTopic(e.target.value)}
                                    maxLength={1200}
                                    rows={3}
                                    placeholder="e.g. How artificial intelligence is changing modern education..."
                                    className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 text-white outline-none transition focus:border-[var(--accent)]"
                                />
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Writing Style
                                    </label>
                                    <select
                                        value={aiStyle}
                                        onChange={(e) => setAiStyle(e.target.value)}
                                        className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 text-white outline-none focus:border-[var(--accent)]"
                                    >
                                        <option value="professional">Professional & Informative</option>
                                        <option value="engaging">Engaging & Conversational</option>
                                        <option value="beginner-friendly">Beginner Friendly</option>
                                        <option value="thought-leadership">Thought Leadership</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Blog Language
                                    </label>
                                    <select
                                        value={aiLanguage}
                                        onChange={(e) => setAiLanguage(e.target.value)}
                                        className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 text-white outline-none focus:border-[var(--accent)]"
                                    >
                                        <option value="English">English</option>
                                        <option value="Bengali">বাংলা (Bengali)</option>
                                    </select>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleAIGenerate}
                                disabled={generating || !aiTopic.trim() || !editor}
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-3 font-semibold text-black transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                            >
                                {generating ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Generating Blog & Cover...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles size={18} />
                                        Generate Blog & Cover with AI
                                    </>
                                )}
                            </button>
                        </div>

                        <p className="text-xs leading-relaxed text-gray-500">
                            AI-generated content and cover image will replace the current draft details. Always review everything before saving.
                        </p>
                    </section>

                    {/* Basic Information */}
                    <section className="space-y-5 rounded-xl border border-white/10 bg-[#171717] p-4 sm:p-6">
                        <h2 className="text-xl font-semibold">
                            Basic Information
                        </h2>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Post Title *
                            </label>

                            <input
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                required
                                maxLength={250}
                                placeholder="Enter your post title"
                                className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Slug *
                            </label>

                            <input
                                name="slug"
                                value={form.slug}
                                onChange={handleSlugChange}
                                required
                                placeholder="your-post-url"
                                className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                            />

                            <p className="mt-2 text-xs text-gray-500">
                                URL: /blog/{form.slug || "your-post-slug"}
                            </p>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Excerpt *
                            </label>

                            <textarea
                                name="excerpt"
                                value={form.excerpt}
                                onChange={handleChange}
                                required
                                maxLength={2000}
                                rows={3}
                                placeholder="Write a short description..."
                                className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                            />
                            <p className="mt-1 text-right text-xs text-gray-500">{form.excerpt.length.toLocaleString()} / 2,000 characters</p>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Category *
                                </label>

                                <input
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    required
                                    placeholder="Technology"
                                    className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Tags
                                </label>

                                <input
                                    name="tags"
                                    value={form.tags}
                                    onChange={handleChange}
                                    placeholder="React, Next.js, JavaScript"
                                    className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                                />

                                <p className="mt-2 text-xs text-gray-500">
                                    Separate tags with commas.
                                </p>
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Reading Time (Minutes) *
                            </label>

                            <input
                                type="number"
                                name="readingTime"
                                value={form.readingTime}
                                onChange={handleChange}
                                min="1"
                                max="120"
                                step="1"
                                required
                                placeholder="5"
                                className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                            />

                            <p className="mt-2 text-xs text-gray-500">
                                Estimated time required to read this article.
                            </p>
                        </div>
                    </section>

                    {/* Cover Image Upload */}
                    <section className="space-y-5 rounded-xl border border-white/10 bg-[#171717] p-6">
                        <h2 className="text-xl font-semibold">
                            Cover Image
                        </h2>

                        <input
                            ref={coverInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleCoverUpload}
                            className="hidden"
                        />

                        {!form.coverImageUrl ? (
                            <button
                                type="button"
                                onClick={() => coverInputRef.current?.click()}
                                disabled={uploadingCover}
                                className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/10 bg-[#0f0f0f] px-5 py-12 transition hover:border-[var(--accent)] disabled:opacity-50"
                            >
                                {uploadingCover ? (
                                    <>
                                        <Loader2
                                            size={35}
                                            className="mb-3 animate-spin text-[var(--accent)]"
                                        />

                                        <span className="font-medium">
                                            Uploading Cover Image...
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <Upload
                                            size={35}
                                            className="mb-3 text-[var(--accent)]"
                                        />

                                        <span className="font-medium">
                                            Click to Upload Cover Image
                                        </span>

                                        <span className="mt-2 text-xs text-gray-500">
                                            PNG, JPG, WEBP or GIF (Maximum 5 MB)
                                        </span>
                                    </>
                                )}
                            </button>
                        ) : (

                            <div className="relative overflow-hidden rounded-xl border border-white/10">
                                <div className="relative h-56 w-full sm:h-72 md:h-80">
                                    <NextImage
                                        src={form.coverImageUrl}
                                        alt={form.coverImageAlt || "Cover preview"}
                                        fill
                                        unoptimized
                                        sizes="(max-width: 768px) 100vw, 800px"
                                        className="object-cover"
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={removeCoverImage}
                                    className="absolute right-3 top-3 flex items-center gap-2 rounded-lg bg-black/80 px-3 py-2 text-sm text-white transition hover:bg-red-600"
                                >
                                    <X size={16} />
                                    Remove
                                </button>
                            </div>

                        )}

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Or paste an Image URL
                            </label>
                            <input
                                type="url"
                                name="coverImageUrl"
                                value={form.coverImageUrl}
                                onChange={handleCoverUrlChange}
                                placeholder="https://example.com/image.jpg"
                                className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                            />
                            <p className="mt-2 text-xs text-gray-500">
                                Upload an image above or paste a publicly accessible image URL.
                            </p>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Image Alt Text
                            </label>

                            <input
                                name="coverImageAlt"
                                value={form.coverImageAlt}
                                onChange={handleChange}
                                placeholder="Describe your cover image"
                                className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                            />
                        </div>
                    </section>

                    {/* Rich Text Editor */}
                    <section className="space-y-4 rounded-xl border border-white/10 bg-[#171717] p-4 sm:p-6">
                        <h2 className="text-xl font-semibold">
                            Post Content *
                        </h2>

                        {/* Toolbar */}
                        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">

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
                                onClick={() =>
                                    editor?.chain().focus().toggleBulletList().run()
                                }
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
                                onClick={() =>
                                    editor?.chain().focus().toggleBlockquote().run()
                                }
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
                                onClick={insertImage}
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

                        {/* Editor */}
                        <div className="overflow-hidden rounded-lg border border-white/10">
                            <EditorContent editor={editor} />
                        </div>

                        {uploadingEditorImage && (
                            <p className="flex items-center gap-2 text-sm text-[var(--accent)]">
                                <Loader2 size={16} className="animate-spin" />
                                Uploading image to Cloudinary...
                            </p>
                        )}

                        <p className="text-xs text-gray-500">
                            Write your article and use the toolbar to format text,
                            insert links and upload images.
                        </p>
                    </section>

                    {/* Publishing Options */}
                    <section className="space-y-5 rounded-xl border border-white/10 bg-[#171717] p-6">
                        <h2 className="text-xl font-semibold">
                            Publishing Options
                        </h2>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Post Status
                            </label>

                            <select
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                            >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                            </select>
                        </div>

                        <label className="flex cursor-pointer items-center gap-3 text-sm">
                            <input
                                type="checkbox"
                                name="featured"
                                checked={form.featured}
                                onChange={handleChange}
                                className="h-4 w-4 accent-[var(--accent)]"
                            />

                            Mark as Featured Post
                        </label>

                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--accent)]/20 bg-[var(--accent)]/[0.04] p-4 text-sm">
                            <input type="checkbox" name="sendNotification" checked={form.sendNotification} onChange={handleChange} className="mt-0.5 h-4 w-4 accent-[var(--accent)]" />
                            <span>
                                <span className="block font-medium text-white">Send push notification to subscribers</span>
                                <span className="mt-1 block text-xs leading-5 text-gray-400">Only sends when this post is published. Leave unchecked to publish silently.</span>
                            </span>
                        </label>
                    </section>

                    {/* SEO Settings */}
                    <section className="space-y-5 rounded-xl border border-white/10 bg-[#171717] p-6">
                        <h2 className="text-xl font-semibold">
                            SEO Settings
                        </h2>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                SEO Title
                            </label>

                            <input
                                name="seoTitle"
                                value={form.seoTitle}
                                onChange={handleChange}
                                placeholder="SEO optimized title"
                                className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                SEO Description
                            </label>

                            <textarea
                                name="seoDescription"
                                value={form.seoDescription}
                                onChange={handleChange}
                                rows={3}
                                placeholder="SEO meta description"
                                className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                SEO Keywords
                            </label>
                            <input
                                name="seoKeywords"
                                value={form.seoKeywords}
                                onChange={handleChange}
                                placeholder="Next.js, web development, JavaScript"
                                className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                            />
                            <p className="mt-1 text-xs text-gray-500">Separate keywords with commas. AI will generate these when you create a blog draft.</p>
                        </div>
                    </section>

                    {/* Submit Buttons */}
                    <div className="flex flex-col gap-3 pb-10 sm:flex-row sm:flex-wrap">

                        <button
                            type="submit"
                            disabled={
                                saving ||
                                uploadingCover ||
                                uploadingEditorImage ||
                                !editor
                            }
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-3 font-semibold text-black transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-6"
                        >
                            {saving ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save size={18} />
                                    Create Post
                                </>
                            )}
                        </button>

                        <Link
                            href="/admin/posts"
                            className="w-full rounded-lg border border-white/10 px-6 py-3 text-center font-semibold transition hover:border-white/30 sm:w-auto"
                        >
                            Cancel
                        </Link>

                    </div>
                </form>
            </div>
        </main>
    );
}

// Toolbar Button Component
function ToolbarButton({
    children,
    onClick,
    active = false,
    disabled = false,
    label,
}) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            disabled={disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={onClick}
            className={`rounded-lg border p-2 transition disabled:cursor-not-allowed disabled:opacity-40 ${
                active
                    ? "border-[var(--accent)] text-[var(--accent)]"
                    : "border-white/10 text-gray-300 hover:border-[var(--accent)] hover:text-[var(--accent)]"
            }`}
        >
            {children}
        </button>
    );
}