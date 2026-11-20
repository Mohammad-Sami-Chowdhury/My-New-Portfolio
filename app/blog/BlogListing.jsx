
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Search,
  ArrowUpRight,
  Clock3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Tag,
} from "lucide-react";

function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function BlogListing() {
  const [posts, setPosts] = useState([]);
  const [featuredPost, setFeaturedPost] = useState(null);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [category, setCategory] = useState("");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalPosts: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPosts() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: String(page),
          limit: "9",
        });

        if (appliedSearch) {
          params.set("search", appliedSearch);
        }

        if (category) {
          params.set("category", category);
        }

        const response = await fetch(
          `/api/blog?${params.toString()}`,
          { signal: controller.signal }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to load blog posts."
          );
        }

        setPosts(data.posts || []);
        setFeaturedPost(data.featuredPost || null);
        setCategories(data.categories || []);
        setPagination(data.pagination);

      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Blog fetch error:", err);
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchPosts();

    return () => controller.abort();
  }, [page, category, appliedSearch]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(search.trim());
  };

  const PostCard = ({ post, index }) => (
    <motion.article
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className="group overflow-hidden rounded-2xl border border-white/10 bg-[#171717] transition-all duration-300 hover:border-[var(--accent)]/50 hover:-translate-y-1"
    >
      <Link href={`/blog/${post.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-[#222]">
          {post.coverImage?.url ? (
            <Image
              src={post.coverImage.url}
              alt={post.coverImage.alt || post.title}
              fill
              sizes="(max-width: 768px) 100vw, 400px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <BookOpen size={45} className="text-[var(--accent)]" />
            </div>
          )}

          <span className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/70 px-3 py-1 text-xs text-[var(--accent)] backdrop-blur">
            {post.category}
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-gray-400">
            <span className="flex items-center gap-1.5">
              <CalendarDays size={14} />
              {formatDate(post.publishedAt || post.createdAt)}
            </span>

            <span className="flex items-center gap-1.5">
              <Clock3 size={14} />
              {post.readingTime || 1} min read
            </span>
          </div>

          <h3 className="mb-3 line-clamp-2 text-xl font-semibold text-white transition-colors group-hover:text-[var(--accent)]">
            {post.title}
          </h3>

          <p className="mb-5 line-clamp-3 text-sm leading-7 text-gray-400">
            {post.excerpt}
          </p>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[var(--accent)]">
              Read Article
            </span>

            <ArrowUpRight
              size={19}
              className="text-[var(--accent)] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </div>
        </div>
      </Link>
    </motion.article>
  );

  return (
    <main className="min-h-screen bg-[#080D0B] px-4 pb-20 pt-28 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Hero Section */}
        <section className="mb-14 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-3xl"
          >
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--accent)] bg-[var(--accent)]/10 px-4 py-2 text-sm text-[var(--accent)]">
              <BookOpen size={16} />
              My Blog & Articles
            </span>

            <h1 className="mb-6 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Thoughts, Ideas &
              <span className="block text-[var(--accent)]">
                Knowledge Sharing.
              </span>
            </h1>

            <p className="mx-auto max-w-2xl text-sm leading-7 text-gray-400 sm:text-base">
              Explore my latest articles, programming tutorials,
              development experiences, and technology insights.
            </p>
          </motion.div>
        </section>

        {/* Search & Category Filter */}
        <section className="mb-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

            <form
              onSubmit={handleSearch}
              className="flex w-full gap-2 md:max-w-md"
            >
              <div className="relative flex-1">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search articles..."
                  className="w-full rounded-xl border border-white/10 bg-[#171717] py-3 pl-12 pr-4 text-sm text-white outline-none transition focus:border-[var(--accent)]"
                />
              </div>

              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-black transition hover:bg-[var(--accent-hover)] sm:px-5"
              >
                Search
              </button>
            </form>

            <div className="flex w-full items-center gap-3 md:w-auto">
              <Tag size={17} className="text-[var(--accent)]" />

              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="min-w-0 w-full max-w-full rounded-xl border border-white/10 bg-[#171717] px-3 py-3 text-sm text-gray-300 outline-none focus:border-[var(--accent)] sm:max-w-[220px] sm:px-4"
              >
                <option value="">All Categories</option>

                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">
            <span>
              {pagination.totalPosts} articles available
            </span>

            {(appliedSearch || category) && (
              <button
                onClick={() => {
                  setSearch("");
                  setAppliedSearch("");
                  setCategory("");
                  setPage(1);
                }}
                className="text-[var(--accent)] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </section>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl border border-white/10 bg-[#171717]"
              >
                <div className="aspect-[16/10] bg-[#252525]" />
                <div className="space-y-4 p-6">
                  <div className="h-3 w-1/3 rounded bg-[#252525]" />
                  <div className="h-5 w-4/5 rounded bg-[#252525]" />
                  <div className="h-3 w-full rounded bg-[#252525]" />
                  <div className="h-3 w-2/3 rounded bg-[#252525]" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8 text-center">
            <p className="mb-4 text-red-400">{error}</p>

            <button
              onClick={() => setPage((current) => current)}
              className="rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-black"
            >
              Retry
            </button>
          </div>
        )}

        {/* Blog Posts */}
        {!loading && !error && (posts.length > 0 || featuredPost) && (
          <>
            {/* Featured Blog */}
            {featuredPost && page === 1 && !appliedSearch && !category && (
              <section className="mb-14">
                <div className="mb-6 flex items-center gap-3">
                  <span className="h-6 w-1 rounded-full bg-[var(--accent)]" />
                  <h2 className="text-xl font-bold">
                    Featured Article
                  </h2>
                </div>

                <Link
                  href={`/blog/${featuredPost.slug}`}
                  className="group grid overflow-hidden rounded-3xl border border-white/10 bg-[#171717] transition hover:border-[var(--accent)]/50 md:grid-cols-2"
                >
                  <div className="relative min-h-[260px] overflow-hidden bg-[#222]">
                    {featuredPost.coverImage?.url ? (
                      <Image
                        src={featuredPost.coverImage.url}
                        alt={featuredPost.coverImage.alt || featuredPost.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 1200px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex min-h-[260px] items-center justify-center">
                        <BookOpen size={55} className="text-[var(--accent)]" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col justify-center p-7 sm:p-10">
                    <span className="mb-5 w-fit rounded-full bg-[var(--accent)]/10 px-4 py-2 text-xs text-[var(--accent)]">
                      Featured Article
                    </span>

                    <h3 className="mb-4 text-2xl font-bold leading-tight transition-colors group-hover:text-[var(--accent)] sm:text-3xl">
                      {featuredPost.title}
                    </h3>

                    <p className="mb-6 line-clamp-3 text-sm leading-7 text-gray-400">
                      {featuredPost.excerpt}
                    </p>

                    <div className="mb-6 flex flex-wrap gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={14} />
                        {formatDate(featuredPost.publishedAt)}
                      </span>

                      <span className="flex items-center gap-2">
                        <Clock3 size={14} />
                        {featuredPost.readingTime || 1} min read
                      </span>
                    </div>

                    <span className="flex items-center gap-2 font-semibold text-[var(--accent)]">
                      Read Featured Article
                      <ArrowUpRight size={19} />
                    </span>
                  </div>
                </Link>
              </section>
            )}

            {/* All Articles */}
            <section>
              <div className="mb-6 flex items-center gap-3">
                <span className="h-6 w-1 rounded-full bg-[var(--accent)]" />
                <h2 className="text-xl font-bold">
                  {appliedSearch || category
                    ? "Search Results"
                    : "Latest Articles"}
                </h2>
              </div>

              {posts.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {posts.map((post, index) => (
                    <PostCard
                      key={post._id}
                      post={post}
                      index={index}
                    />
                  ))}
                </div>
              ) : (
                featuredPost && (
                  <p className="text-sm text-gray-400">
                    Featured article is displayed above.
                  </p>
                )
              )}
            </section>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-14 flex flex-wrap items-center justify-center gap-4">
                <button
                  disabled={page <= 1}
                  onClick={() => {
                    setPage((current) => current - 1);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm transition hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>

                <span className="text-sm text-gray-400">
                  Page <span className="text-[var(--accent)]">{page}</span> of{" "}
                  {pagination.totalPages}
                </span>

                <button
                  disabled={page >= pagination.totalPages}
                  onClick={() => {
                    setPage((current) => current + 1);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm transition hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            )}
          </>
        )}

        {/* Empty State */}
        {!loading && !error && posts.length === 0 && (
          <div className="rounded-3xl border border-white/10 bg-[#171717] px-6 py-20 text-center">
            <BookOpen
              size={45}
              className="mx-auto mb-5 text-[var(--accent)]"
            />

            <h2 className="mb-3 text-2xl font-bold">
              No Articles Found
            </h2>

            <p className="text-sm text-gray-400">
              No published articles match your search.
            </p>

            {(appliedSearch || category) && (
              <button
                onClick={() => {
                  setSearch("");
                  setAppliedSearch("");
                  setCategory("");
                  setPage(1);
                }}
                className="mt-6 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-black"
              >
                View All Articles
              </button>
            )}
          </div>
        )}

      </div>
    </main>
  );
}
