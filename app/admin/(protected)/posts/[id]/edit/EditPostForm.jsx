"use client";

import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TiptapImage from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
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
    Bold,
    Italic,
    Underline as UnderlineIcon,
    Heading1,
    Heading2,
    List,
    ListOrdered,
    Link as LinkIcon,
    Quote,
    Undo,
    Redo,
} from "lucide-react";
import { uploadToCloudinary } from "../../../../../lib/uploadToCloudinary";
import { deleteBlogCover } from "../../../../../lib/deleteBlogCover";

export default function EditPostForm({ postId }) {
    const router = useRouter();
    const fileInputRef = useRef(null);
    const editorImageInputRef = useRef(null);
    const temporaryCoverPublicIdRef = useRef("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [uploadingEditorImage, setUploadingEditorImage] = useState(false);
    const [initialContent, setInitialContent] = useState(null);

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
        status: "draft",
        featured: false,
        sendNotification: false,
        seoTitle: "",
        seoDescription: "",
        seoKeywords: "",
    });

    // Tiptap editor (same configuration as the Create Post page).
    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            TiptapImage,
            LinkExtension.configure({
                openOnClick: false,
                HTMLAttributes: { class: "text-[var(--accent)] underline" },
            }),
        ],
        content: { type: "doc", content: [{ type: "paragraph", content: [] }] },
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: "min-h-[350px] w-full bg-[#1C1C22] p-4 text-white outline-none prose prose-invert max-w-none",
            },
        },
    });

    // Load the saved Tiptap document once both the post and editor are ready.
    useEffect(() => {
        if (!editor || !initialContent) return;
        editor.commands.setContent(initialContent);
    }, [editor, initialContent]);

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
                    category: Array.isArray(post.category) ? post.category.join(", ") : post.category || "",
                    tags: Array.isArray(post.tags)
                        ? post.tags.join(", ")
                        : "",
                    readingTime: post.readingTime ?? 1,
                    coverImageUrl: post.coverImage?.url || "",
                    coverImagePublicId: post.coverImage?.publicId || "",
                    coverImageAlt: post.coverImage?.alt || "",
                    status: post.status || "draft",
                    featured: post.featured || false,
                    sendNotification: false,
                    seoTitle: post.seoTitle || "",
                    seoDescription: post.seoDescription || "",
                    seoKeywords: Array.isArray(post.seoKeywords) ? post.seoKeywords.join(", ") : "",
                });

                let savedContent = post.content;
                if (typeof savedContent === "string") {
                    try {
                        savedContent = JSON.parse(savedContent);
                    } catch {
                        savedContent = null;
                    }
                }
                if (!savedContent || typeof savedContent !== "object" || savedContent.type !== "doc") {
                    savedContent = { type: "doc", content: [{ type: "paragraph" }] };
                }
                setInitialContent(savedContent);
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

    // Allow a cover image to be supplied through an external URL.
    const handleCoverUrlChange = (event) => {
        const value = event.target.value;
        const temporaryPublicId = temporaryCoverPublicIdRef.current;
        temporaryCoverPublicIdRef.current = "";

        setForm((prev) => ({
            ...prev,
            coverImageUrl: value,
            coverImagePublicId: "",
        }));

        // Clean up only an image uploaded during this edit session.
        if (temporaryPublicId) {
            deleteBlogCover(temporaryPublicId).catch((cleanupError) => {
                console.error("Temporary cover cleanup failed:", cleanupError);
            });
        }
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

    // Upload an image inside the article editor.
    const handleEditorImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file || !editor) return;

        setUploadingEditorImage(true);
        setError("");
        try {
            const uploaded = await uploadToCloudinary(file);
            editor.chain().focus().setImage({ src: uploaded.url, alt: file.name }).run();
        } catch (err) {
            setError(err.message || "Editor image upload failed.");
        } finally {
            setUploadingEditorImage(false);
            e.target.value = "";
        }
    };

    const insertLink = () => {
        if (!editor) return;
        const value = window.prompt("Enter link URL:");
        if (!value) return;
        try {
            const url = new URL(value);
            if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid protocol");
            editor.chain().focus().extendMarkRange("link").setLink({ href: url.href }).run();
        } catch {
            setError("Please enter a valid HTTP or HTTPS URL.");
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

        if (!editor) {
            setError("Editor is not ready.");
            setSaving(false);
            return;
        }

        if (!form.coverImageUrl.trim()) {
            setError("Please upload a cover image or paste an image URL.");
            setSaving(false);
            return;
        }

        try {
            const coverUrl = new URL(form.coverImageUrl.trim());
            if (!["http:", "https:"].includes(coverUrl.protocol)) {
                throw new Error();
            }
        } catch {
            setError("Please enter a valid HTTP or HTTPS image URL.");
            setSaving(false);
            return;
        }

        const parsedContent = editor.getJSON();
        const hasImage = parsedContent.content?.some((node) => node.type === "image");
        if (!editor.getText().trim() && !hasImage) {
            setError("Please write some post content.");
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
                    category: form.category.split(",").map((category) => category.trim()).filter(Boolean),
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
                    sendNotification: form.sendNotification,
                    seoTitle: form.seoTitle,
                    seoDescription: form.seoDescription,
                    seoKeywords: form.seoKeywords.split(",").map((keyword) => keyword.trim()).filter(Boolean),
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
            <div className="flex min-h-screen items-center justify-center bg-[#080D0B] text-white">
                <Loader2 className="animate-spin text-[var(--accent)]" size={35} />
            </div>
        );
    }

    if (error && !form.title) {
        return (
            <div className="min-h-screen bg-[#080D0B] px-4 py-6 text-white sm:p-6">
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
        <main className="min-h-screen w-full overflow-x-clip bg-[#080D0B] px-4 py-6 text-white sm:px-6 sm:py-10">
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
                    <input
                        ref={editorImageInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleEditorImageUpload}
                        className="hidden"
                    />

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
                            placeholder="Enter post title"
                            className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                        />
                        <CharacterCounter value={form.title} maxLength={180} />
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
                        <CharacterCounter value={form.slug} maxLength={180} />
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
                            rows={3}
                            placeholder="Short description of your post"
                            className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                        />
                        <CharacterCounter value={form.excerpt} maxLength={300} />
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
                            placeholder="Web Development, Technology..."
                            className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] px-4 py-3 outline-none focus:border-[var(--accent)]"
                        />
                        <CharacterCounter value={form.category} maxLength={500} />
                        <p className="mt-2 text-xs text-gray-500">Separate categories with commas.</p>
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
                        <CharacterCounter value={form.tags} />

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
                                    unoptimized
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

                    {/* External Cover Image URL */}
                    <div className="mt-4">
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
                        <CharacterCounter value={form.coverImageUrl} maxLength={2000} />
                        <p className="mt-2 text-xs text-gray-500">
                            Upload an image above or paste a publicly accessible image URL.
                        </p>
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
                        <CharacterCounter value={form.coverImageAlt} maxLength={180} />
                    </div>

                    {/* Rich Text Editor */}
                    <section className="space-y-4 rounded-xl border border-white/10 bg-[#171717] p-4 sm:p-6">
                        <h2 className="text-xl font-semibold">Post Content *</h2>

                        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
                            <ToolbarButton label="Bold" active={editor?.isActive("bold")} disabled={!editor} onClick={() => editor?.chain().focus().toggleBold().run()}><Bold size={17} /></ToolbarButton>
                            <ToolbarButton label="Italic" active={editor?.isActive("italic")} disabled={!editor} onClick={() => editor?.chain().focus().toggleItalic().run()}><Italic size={17} /></ToolbarButton>
                            <ToolbarButton label="Underline" active={editor?.isActive("underline")} disabled={!editor} onClick={() => editor?.chain().focus().toggleUnderline().run()}><UnderlineIcon size={17} /></ToolbarButton>
                            <ToolbarButton label="Heading 1" active={editor?.isActive("heading", { level: 1 })} disabled={!editor} onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}><Heading1 size={17} /></ToolbarButton>
                            <ToolbarButton label="Heading 2" active={editor?.isActive("heading", { level: 2 })} disabled={!editor} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 size={17} /></ToolbarButton>
                            <ToolbarButton label="Bullet List" active={editor?.isActive("bulletList")} disabled={!editor} onClick={() => editor?.chain().focus().toggleBulletList().run()}><List size={17} /></ToolbarButton>
                            <ToolbarButton label="Numbered List" active={editor?.isActive("orderedList")} disabled={!editor} onClick={() => editor?.chain().focus().toggleOrderedList().run()}><ListOrdered size={17} /></ToolbarButton>
                            <ToolbarButton label="Blockquote" active={editor?.isActive("blockquote")} disabled={!editor} onClick={() => editor?.chain().focus().toggleBlockquote().run()}><Quote size={17} /></ToolbarButton>
                            <ToolbarButton label="Insert Link" disabled={!editor} onClick={insertLink}><LinkIcon size={17} /></ToolbarButton>
                            <ToolbarButton label="Upload Image" disabled={!editor || uploadingEditorImage} onClick={() => editorImageInputRef.current?.click()}>{uploadingEditorImage ? <Loader2 size={17} className="animate-spin" /> : <ImageIcon size={17} />}</ToolbarButton>
                            <ToolbarButton label="Undo" disabled={!editor} onClick={() => editor?.chain().focus().undo().run()}><Undo size={17} /></ToolbarButton>
                            <ToolbarButton label="Redo" disabled={!editor} onClick={() => editor?.chain().focus().redo().run()}><Redo size={17} /></ToolbarButton>
                        </div>

                        <div className="overflow-hidden rounded-lg border border-white/10">
                            <EditorContent editor={editor} />
                        </div>
                        {uploadingEditorImage && <p className="flex items-center gap-2 text-sm text-[var(--accent)]"><Loader2 size={16} className="animate-spin" />Uploading image to Cloudinary...</p>}
                        <p className="text-xs text-gray-500">Edit your article using the formatting toolbar. Existing content is loaded automatically.</p>
                    </section>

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

                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--accent)]/20 bg-[var(--accent)]/[0.04] p-4 text-sm">
                        <input type="checkbox" name="sendNotification" checked={form.sendNotification} onChange={handleChange} className="mt-0.5 h-4 w-4 accent-[var(--accent)]" />
                        <span>
                            <span className="block font-medium">Send push notification to subscribers</span>
                            <span className="mt-1 block text-xs leading-5 text-gray-400">Only sends when moving a draft to Published. Editing an already published post will not resend notifications.</span>
                        </span>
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
                        <CharacterCounter value={form.seoTitle} maxLength={180} />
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
                        <CharacterCounter value={form.seoDescription} maxLength={300} />
                    </div>

                    {/* SEO Keywords */}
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
                        <CharacterCounter value={form.seoKeywords} maxLength={1500} />
                        <p className="mt-1 text-xs text-gray-500">Separate keywords with commas.</p>
                    </div>

                    {/* Submit */}
                    <div className="flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:flex-wrap">
                        <button
                            type="submit"
                            disabled={saving || uploadingImage || uploadingEditorImage || !editor}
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

function CharacterCounter({ value = "", maxLength }) {
  const count = String(value ?? "").length;
  const isOverLimit = typeof maxLength === "number" && count > maxLength;
  const colorClass = isOverLimit
    ? "text-red-400"
    : typeof maxLength === "number"
      ? "text-emerald-400"
      : "text-gray-500";

  return (
    <p
      aria-live="polite"
      className={`mt-1 text-right text-xs font-medium ${colorClass}`}
    >
      {count}{typeof maxLength === "number" ? ` / ${maxLength}` : ""} characters
    </p>
  );
}

function ToolbarButton({ children, onClick, active = false, disabled = false, label }) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            disabled={disabled}
            onMouseDown={(event) => event.preventDefault()}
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