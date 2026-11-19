"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    Save,
    Loader2,
    Image as ImageIcon,
    Upload,
    X,
} from "lucide-react";
import { uploadToCloudinary } from "../../../../../lib/uploadToCloudinary";
import { deleteBlogCover } from "../../../../../lib/deleteBlogCover";

export default function EditPostForm({ postId }) {
    const router = useRouter();
    const fileInputRef = useRef(null);
    const temporaryCoverPublicIdRef = useRef("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [form, setForm] = useState({
        title: "",
        slug: "",
        excerpt: "",
        category: "",
        tags: "",
        readingTime: 1,
        coverImageUrl: "",
        coverImagePublicId: "",
        coverImageAlt: "",
        content: "",
        status: "draft",
        featured: false,
        seoTitle: "",
        seoDescription: "",
    });

    // Fetch Existing Post
    useEffect(() => {
        const fetchPost = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(`/api/admin/posts/${postId}`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load post");
                }

                const post = data.post || data;

                setForm({
                    title: post.title || "",
                    slug: post.slug || "",
                    excerpt: post.excerpt || "",
                    category: post.category || "",
                    tags: Array.isArray(post.tags)
                        ? post.tags.join(", ")
                        : "",
                    readingTime: post.readingTime ?? 1,
                    coverImageUrl: post.coverImage?.url || "",
                    coverImagePublicId: post.coverImage?.publicId || "",
                    coverImageAlt: post.coverImage?.alt || "",
                    content:
                        typeof post.content === "string"
                            ? post.content
                            : JSON.stringify(post.content || {}, null, 2),
                    status: post.status || "draft",
                    featured: post.featured || false,
                    seoTitle: post.seoTitle || "",
                    seoDescription: post.seoDescription || "",
                });
            } catch (err) {
                setError(err.message || "Something went wrong");
            } finally {
                setLoading(false);
            }
        };

        if (postId) {
            fetchPost();
        }
    }, [postId]);

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    // Upload Cover Image
    const handleImageUpload = async (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        setUploadingImage(true);
        setError("");
        setSuccess("");

        try {
            const uploadedImage = await uploadToCloudinary(file);

            const previousTemporaryPublicId = temporaryCoverPublicIdRef.current;
            if (
                previousTemporaryPublicId &&
                previousTemporaryPublicId !== uploadedImage.publicId
            ) {
                try {
                    await deleteBlogCover(previousTemporaryPublicId);
                } catch (cleanupError) {
                    console.error("Previous temporary cover cleanup failed:", cleanupError);
                }
            }

            temporaryCoverPublicIdRef.current = uploadedImage.publicId;

            setForm((prev) => ({
                ...prev,
                coverImageUrl: uploadedImage.url,
                coverImagePublicId: uploadedImage.publicId,
            }));

            setSuccess("Image uploaded successfully!");
        } catch (err) {
            setError(err.message || "Image upload failed.");
        } finally {
            setUploadingImage(false);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    // Remove Cover Image From Form
    const handleRemoveImage = async () => {
        const temporaryPublicId = temporaryCoverPublicIdRef.current;
        temporaryCoverPublicIdRef.current = "";

        setForm((prev) => ({
            ...prev,
            coverImageUrl: "",
            coverImagePublicId: "",
            coverImageAlt: "",
        }));

        setSuccess("");

        // Only delete images uploaded during this edit session.
        // The original saved cover is deleted by the PUT route after a successful save.
        if (temporaryPublicId) {
            try {
                await deleteBlogCover(temporaryPublicId);
            } catch (cleanupError) {
                console.error("Temporary cover removal failed:", cleanupError);
                setError("Cover removed from the form, but Cloudinary cleanup failed. Please check the server logs.");
            }
        }
    };

    // Update Post
    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        const readingTime = Number(form.readingTime);

        if (
            !Number.isInteger(readingTime) ||
            readingTime < 1 ||
            readingTime > 120
        ) {
            setError("Reading time must be between 1 and 120 minutes.");
            setSaving(false);
            return;
        }

        let parsedContent;

        try {
            parsedContent = JSON.parse(form.content);

            if (
                !parsedContent ||
                typeof parsedContent !== "object" ||
                !parsedContent.type
            ) {
                throw new Error("Invalid editor JSON");
            }
        } catch {
            setError("Content must be valid Tiptap JSON.");
            setSaving(false);
            return;
        }

        try {
            const response = await fetch(`/api/admin/posts/${postId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    title: form.title,
                    slug: form.slug,
                    excerpt: form.excerpt,
                    category: form.category,
                    tags: form.tags
                        .split(",")
                        .map((tag) => tag.trim())
                        .filter(Boolean),

                    readingTime,

                    coverImage: {
                        url: form.coverImageUrl,
                        publicId: form.coverImagePublicId,
                        alt: form.coverImageAlt,
                    },
                    content: parsedContent,
                    status: form.status,
                    featured: form.featured,
                    seoTitle: form.seoTitle,
                    seoDescription: form.seoDescription,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update post");
            }

            // The newly uploaded temporary cover is now attached to the saved post.
            temporaryCoverPublicIdRef.current = "";

            setSuccess("Post updated successfully!");

            setTimeout(() => {
                router.push("/admin/posts");
                router.refresh();
            }, 1000);
        } catch (err) {
            setError(err.message || "Something went wrong");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#1C1C22] text-white">
                <Loader2 className="animate-spin text-[var(--accent)]" size={35} />
            </div>
        );
    }

    if (error && !form.title) {
        return (
            <div className="min-h-screen bg-[#1C1C22] px-4 py-6 text-white sm:p-6">
                <p className="mb-4 text-red-400">{error}</p>

                <Link
                    href="/admin/posts"
                    className="text-[var(--accent)] hover:underline"
                >
                    Back to Posts
                </Link>
            </div>
        );
    }

    return (
        <main className="min-h-screen w-full overflow-x-clip bg-[#1C1C22] px-4 py-6 text-white sm:px-6 sm:py-10">
            <div className="mx-auto max-w-4xl">

                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/admin/posts"
                        className="mb-4 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-[var(--accent)]"
                    >
                        <ArrowLeft size={16} />
                        Back to Posts
                    </Link>

                    <h1 className="text-2xl font-bold sm:text-3xl">
                        Edit <span className="text-[var(--accent)]">Post</span>
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Update your blog article.
                    </p>
                </div>

                {/* Messages */}
                {error && (
                    <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-5 rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
                        {success}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 rounded-xl border border-white/10 bg-[#171717] p-4 sm:p-6"
                >

                    {/* Title */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Post Title *
                        </label>

                        <input
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            required
                            maxLength={180}
                            placeholder="Enter post title"
                            className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                        />
                    </div>

                    {/* Slug */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Slug *
                        </label>

                        <input
                            name="slug"
                            value={form.slug}
                            onChange={handleChange}
                            required
                            placeholder="post-url-slug"
                            className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                        />
                    </div>

                    {/* Excerpt */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Excerpt *
                        </label>

                        <textarea
                            name="excerpt"
                            value={form.excerpt}
                            onChange={handleChange}
                            required
                            maxLength={300}
                            rows={3}
                            placeholder="Short description of your post"
                            className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                        />
                    </div>

                    {/* Category */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Category *
                        </label>

                        <input
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            required
                            placeholder="Technology, Programming..."
                            className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                        />
                    </div>

                    {/* Tags */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Tags
                        </label>

                        <input
                            name="tags"
                            value={form.tags}
                            onChange={handleChange}
                            placeholder="Next.js, React, JavaScript"
                            className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                        />

                        <p className="mt-2 text-xs text-gray-500">
                            Separate tags with commas.
                        </p>
                    </div>

                    {/* Reading Time */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Reading Time (Minutes) *
                        </label>

                        <input
                            type="number"
                            name="readingTime"
                            value={form.readingTime}
                            onChange={handleChange}
                            required
                            min={1}
                            max={120}
                            step={1}
                            placeholder="Enter reading time"
                            className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                        />

                        <p className="mt-2 text-xs text-gray-500">
                            Estimated time required to read this article.
                        </p>
                    </div>

                    {/* Cover Image Upload */}
                    <div>
                        <label className="mb-3 flex items-center gap-2 text-sm font-medium">
                            <ImageIcon size={17} />
                            Cover Image
                        </label>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                        />

                        {form.coverImageUrl ? (
                            <div className="relative overflow-hidden rounded-xl border border-white/10">
                                <Image
                                    src={form.coverImageUrl}
                                    alt={form.coverImageAlt || "Cover preview"}
                                    width={1200}
                                    height={600}
                                    className="h-64 w-full object-cover"
                                />

                                <button
                                    type="button"
                                    onClick={handleRemoveImage}
                                    disabled={uploadingImage}
                                    className="absolute right-3 top-3 flex items-center gap-2 rounded-lg bg-red-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-600 disabled:opacity-50"
                                >
                                    <X size={16} />
                                    Remove
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploadingImage}
                                className="flex min-h-48 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/20 bg-[#0f0f0f] p-6 transition hover:border-[var(--accent)] disabled:opacity-50"
                            >
                                {uploadingImage ? (
                                    <>
                                        <Loader2
                                            size={32}
                                            className="mb-3 animate-spin text-[var(--accent)]"
                                        />
                                        <span className="text-sm text-gray-300">
                                            Uploading image...
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <Upload
                                            size={32}
                                            className="mb-3 text-[var(--accent)]"
                                        />
                                        <span className="font-medium">
                                            Click to upload image
                                        </span>
                                        <span className="mt-2 text-xs text-gray-500">
                                            PNG, JPG, WEBP (Maximum 5 MB)
                                        </span>
                                    </>
                                )}
                            </button>
                        )}

                        {form.coverImageUrl && (
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploadingImage}
                                className="mt-3 flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm transition hover:border-[var(--accent)] disabled:opacity-50"
                            >
                                {uploadingImage ? (
                                    <Loader2 size={16} className="animate-spin" />
                                ) : (
                                    <Upload size={16} />
                                )}
                                {uploadingImage ? "Uploading..." : "Change Image"}
                            </button>
                        )}
                    </div>

                    {/* Cover Image Alt */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Cover Image Alt Text
                        </label>

                        <input
                            name="coverImageAlt"
                            value={form.coverImageAlt}
                            onChange={handleChange}
                            placeholder="Describe the cover image"
                            className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                        />
                    </div>

                    {/* Content */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Content (Tiptap JSON) *
                        </label>

                        <textarea
                            name="content"
                            value={form.content}
                            onChange={handleChange}
                            required
                            rows={14}
                            spellCheck={false}
                            className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 font-mono text-sm outline-none focus:border-[var(--accent)]"
                        />

                        <p className="mt-2 text-xs text-gray-500">
                            This field currently accepts valid Tiptap JSON.
                        </p>
                    </div>

                    {/* Status */}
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

                    {/* Featured */}
                    <label className="flex cursor-pointer items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            name="featured"
                            checked={form.featured}
                            onChange={handleChange}
                            className="h-4 w-4 accent-[var(--accent)]"
                        />
                        Featured Post
                    </label>

                    {/* SEO Title */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            SEO Title
                        </label>

                        <input
                            name="seoTitle"
                            value={form.seoTitle}
                            onChange={handleChange}
                            placeholder="SEO title"
                            className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                        />
                    </div>

                    {/* SEO Description */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            SEO Description
                        </label>

                        <textarea
                            name="seoDescription"
                            value={form.seoDescription}
                            onChange={handleChange}
                            rows={3}
                            placeholder="SEO description"
                            className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                        />
                    </div>

                    {/* Submit */}
                    <div className="flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:flex-wrap">
                        <button
                            type="submit"
                            disabled={saving || uploadingImage}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-3 font-semibold text-black transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-6"
                        >
                            {saving ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Updating...
                                </>
                            ) : (
                                <>
                                    <Save size={18} />
                                    Update Post
                                </>
                            )}
                        </button>

                        <Link
                            href="/admin/posts"
                            className="w-full rounded-lg border border-white/10 px-6 py-3 text-center text-sm font-semibold transition hover:border-white/30 sm:w-auto"
                        >
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </main>
    );
}