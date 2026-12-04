
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
    Plus,
    Search,
    Edit3,
    Trash2,
    FileText,
    Eye,
    RefreshCw,
    Loader2,
} from "lucide-react";

export default function PostsClient() {
    const router = useRouter();

    const [posts, setPosts] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState("");
    const [error, setError] = useState("");
    const [updatingFeatured, setUpdatingFeatured] = useState("");

    async function fetchPosts() {
        try {

            const response = await fetch("/api/admin/posts", {
                cache: "no-store",
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load posts");
            }

            setPosts(data.posts || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        let cancelled = false;

        fetch("/api/admin/posts", { cache: "no-store" })
            .then(async (response) => {
                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.message || "Failed to load posts");
                }
                return data.posts || [];
            })
            .then((items) => {
                if (!cancelled) setPosts(items);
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

    async function toggleFeatured(post) {
        const featuredCount = posts.filter((item) => item.featured).length;
        if (!post.featured && featuredCount >= 1) {
            alert("Only 1 blog post can be featured on the homepage. Unfeature the current post first.");
            return;
        }

        try {
            setUpdatingFeatured(post._id);
            const response = await fetch(`/api/admin/posts/${post._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ featured: !post.featured }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Failed to update homepage selection");
            setPosts((previous) => previous.map((item) =>
                item._id === post._id ? { ...item, featured: !post.featured } : item
            ));
        } catch (err) {
            alert(err.message);
        } finally {
            setUpdatingFeatured("");
        }
    }

    async function handleDelete(id) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this blog post?"
        );

        if (!confirmed) return;

        try {
            setDeleting(id);

            const response = await fetch(`/api/admin/posts/${id}`, {
                method: "DELETE",
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete post");
            }

            setPosts((previous) =>
                previous.filter((post) => post._id !== id)
            );
        } catch (err) {
            alert(err.message);
        } finally {
            setDeleting("");
        }
    }

    const filteredPosts = posts.filter((post) => {
        const query = search.toLowerCase();

        return (
            post.title?.toLowerCase().includes(query) ||
            (Array.isArray(post.category) ? post.category.join(" ") : post.category || "").toLowerCase().includes(query) ||
            post.slug?.toLowerCase().includes(query)
        );
    });

    const publishedCount = posts.filter(
        (post) => post.status === "published"
    ).length;

    const draftCount = posts.filter(
        (post) => post.status === "draft"
    ).length;

    return (
        <main className="min-h-screen bg-[#080D0B] px-4 py-8 text-white sm:px-8">
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <p className="mb-2 text-sm text-[var(--accent)]">
                            CONTENT MANAGEMENT
                        </p>

                        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                            Blog Posts
                        </h1>

                        <p className="mt-2 text-sm text-zinc-400">
                            Manage all your articles in one place.
                        </p>
                    </div>

                    <Link
                        href="/admin/posts/new"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold transition hover:bg-[var(--accent-hover)] sm:w-auto sm:px-5"
                    >
                        <Plus size={18} />
                        Create New Post
                    </Link>
                </div>

                {/* Statistics */}
                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatCard
                        title="Total Posts"
                        value={posts.length}
                        icon={<FileText size={20} />}
                    />

                    <StatCard
                        title="Published"
                        value={publishedCount}
                        icon={<Eye size={20} />}
                    />

                    <StatCard
                        title="Drafts"
                        value={draftCount}
                        icon={<Edit3 size={20} />}
                    />
                </div>

                {/* Search */}
                <div className="mb-6 flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search posts by title, slug or category..."
                            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[var(--accent)]"
                        />
                    </div>

                    <button
                        onClick={() => {
                            setLoading(true);
                            setError("");
                            fetchPosts();
                        }}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-3 text-sm hover:bg-zinc-800 disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                {/* Error */}
                {error && (
                    <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                        {error}
                    </div>
                )}

                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm">
                    <span className="text-zinc-300">Homepage blog posts</span>
                    <span className={posts.filter((item) => item.featured).length >= 1 ? "font-semibold text-amber-400" : "font-semibold text-[var(--accent)]"}>
                        {posts.filter((item) => item.featured).length}/1 selected
                    </span>
                </div>

                {/* Posts Table */}
                <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60">

                    <div className="border-b border-zinc-800 px-5 py-4">
                        <h2 className="font-semibold">All Articles</h2>
                        <p className="mt-1 text-xs text-zinc-500">
                            {filteredPosts.length} posts found
                        </p>
                    </div>

                    {loading ? (
                        <div className="flex min-h-64 items-center justify-center gap-3 text-zinc-400">
                            <Loader2 className="animate-spin" size={22} />
                            Loading posts...
                        </div>
                    ) : filteredPosts.length === 0 ? (
                        <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
                            <FileText size={38} className="mb-4 text-zinc-600" />

                            <h3 className="font-semibold">
                                {search ? "No matching posts" : "No posts yet"}
                            </h3>

                            <p className="mt-2 text-sm text-zinc-500">
                                {search
                                    ? "Try another search keyword."
                                    : "Create your first blog post to get started."}
                            </p>

                            {!search && (
                                <Link
                                    href="/admin/posts/new"
                                    className="mt-5 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold hover:bg-[var(--accent-hover)]"
                                >
                                    Create Post
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="max-w-full overflow-x-auto overscroll-x-contain">
                            <table className="w-full min-w-[850px] text-left">
                                <thead className="bg-zinc-950/60 text-xs uppercase tracking-wider text-zinc-500">
                                    <tr>
                                        <th className="px-5 py-4">Article</th>
                                        <th className="px-5 py-4">Category</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Homepage</th>
                                        <th className="px-5 py-4">Date</th>
                                        <th className="px-5 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-zinc-800">
                                    {filteredPosts.map((post) => (
                                        <tr
                                            key={post._id}
                                            className="transition hover:bg-zinc-800/40"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="max-w-sm">
                                                    <p className="font-medium text-white">
                                                        {post.title}
                                                    </p>

                                                    <p className="mt-1 truncate text-xs text-zinc-500">
                                                        /{post.slug}
                                                    </p>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs text-zinc-300">
                                                    {(Array.isArray(post.category) ? post.category : [post.category]).filter(Boolean).join(", ")}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                        post.status === "published"
                                                            ? "bg-green-500/10 text-green-400"
                                                            : "bg-yellow-500/10 text-yellow-400"
                                                    }`}
                                                >
                                                    {post.status}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <button
                                                    type="button"
                                                    onClick={() => toggleFeatured(post)}
                                                    disabled={updatingFeatured === post._id || (!post.featured && posts.filter((item) => item.featured).length >= 1)}
                                                    title={post.featured ? "Remove from homepage" : "Show on homepage"}
                                                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs transition hover:border-amber-400/50 disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    {updatingFeatured === post._id ? <Loader2 size={14} className="animate-spin" /> : <span className={post.featured ? "text-amber-400" : "text-zinc-500"}>★</span>}
                                                    {post.featured ? "Selected" : "Select"}
                                                </button>
                                            </td>

                                            <td className="px-5 py-4 text-xs text-zinc-400">
                                                {post.updatedAt
                                                    ? new Date(post.updatedAt).toLocaleDateString()
                                                    : "—"}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() =>
                                                            router.push(
                                                                `/admin/posts/${post._id}/edit`
                                                            )
                                                        }
                                                        title="Edit post"
                                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-700 text-[var(--accent)] transition hover:bg-[var(--accent-hover)]/10"
                                                    >
                                                        <Edit3 size={16} />
                                                    </button>

                                                    <button
                                                        onClick={() => handleDelete(post._id)}
                                                        disabled={deleting === post._id}
                                                        title="Delete post"
                                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-700 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                                                    >
                                                        {deleting === post._id ? (
                                                            <Loader2 size={16} className="animate-spin" />
                                                        ) : (
                                                            <Trash2 size={16} />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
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
    return (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-zinc-400">{title}</p>
                <span className="rounded-lg p-2 text-[var(--accent)]">
                    {icon}
                </span>
            </div>

            <p className="text-3xl font-bold">{value}</p>
        </div>
    );
}
