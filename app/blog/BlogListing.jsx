"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Combobox } from "glisse";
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
import { useRouter } from "next/navigation";

function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function buildBlogUrl(page, search, category) {
  const params = new URLSearchParams();

  if (page > 1) params.set("page", String(page));
  if (search) params.set("search", search);
  if (category) params.set("category", category);

  const query = params.toString();
  return query ? `/blog?${query}` : "/blog";
}

export default function BlogListing({ initialData }) {
  const router = useRouter();
  const {
    posts,
    featuredPost,
    categories,
    pagination,
    search: initialSearch,
    category: initialCategory,
  } = initialData;

  const [localFilters, setLocalFilters] = useState(null);
  const filtersMatchProps =
    localFilters?.initialSearch === initialSearch &&
    localFilters?.initialCategory === initialCategory;
  const search = filtersMatchProps ? localFilters.search : initialSearch;
  const category = filtersMatchProps ? localFilters.category : initialCategory;

  const updateSearch = (value) => {
    setLocalFilters({
      initialSearch,
      initialCategory,
      search: value,
      category,
    });
  };

  const updateCategory = (value) => {
    setLocalFilters({
      initialSearch,
      initialCategory,
      search,
      category: value,
    });
  };

  const handleSearch = (event) => {
    event.preventDefault();
    router.push(buildBlogUrl(1, search.trim(), category));
  };

  const handleCategoryChange = (nextCategory) => {
    updateCategory(nextCategory);
    router.push(buildBlogUrl(1, search.trim(), nextCategory || ""));
  };

  const clearFilters = () => {
    setLocalFilters({
      initialSearch,
      initialCategory,
      search: "",
      category: "",
    });
    router.push("/blog");
  };

  const PostCard = ({ post, index }) => (
    <motion.article
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className="group overflow-hidden rounded-2xl border border-accent/15 bg-white/[0.025] shadow-[0_14px_45px_rgba(0,0,0,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-accent/45 hover:bg-accent/[0.025]"
    >
      <Link href={`/blog/${post.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-white/[0.035]">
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

          <span className="absolute left-4 top-4 rounded-full border border-accent/35 bg-[#080D0B]/85 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-accent backdrop-blur">
            {(Array.isArray(post.category) ? post.category : [post.category]).filter(Boolean).join(", ")}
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

  const hasFilters = Boolean(initialSearch || initialCategory);

  return (
    <main className="min-h-screen overflow-hidden bg-[#080D0B] px-4 pb-20 pt-24 text-white sm:px-6 sm:pt-28 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Hero Section */}
        <section className="relative mb-14 overflow-hidden rounded-3xl border border-accent/15 bg-gradient-to-br from-accent/[0.09] via-white/[0.025] to-transparent px-6 py-10 text-left sm:px-10 sm:py-14 lg:px-14 lg:py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/[0.08] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              <BookOpen size={16} />
              My Blog & Articles
            </span>

            <h1 className="mb-5 text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Thoughts, Ideas &
              <span className="block text-[var(--accent)]">
                Knowledge Sharing.
              </span>
            </h1>

            <p className="max-w-2xl text-sm leading-7 text-white/55 sm:text-base sm:leading-8">
              Explore my latest articles, programming tutorials, development
              experiences, and technology insights.
            </p>
          </motion.div>
        </section>

        {/* Search & Category Filter */}
        <section className="mb-10 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5">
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
                  onChange={(event) => updateSearch(event.target.value)}
                  placeholder="Search articles..."
                  className="w-full rounded-xl border border-white/10 bg-[#080D0B]/70 py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-accent/50 focus:ring-2 focus:ring-accent/10"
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
              <Tag size={17} className="shrink-0 text-[var(--accent)]" />
              <Combobox
                aria-label="Blog category"
                placeholder="All Categories"
                items={[
                  { value: "", label: "All Categories" },
                  ...categories.map((item) => ({
                    value: item,
                    label: item,
                  })),
                ]}
                value={category || ""}
                onValueChange={handleCategoryChange}
                size="lg"
                className="w-full sm:w-[220px]"
              />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">
            <span>{pagination.totalPosts} articles available</span>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="text-[var(--accent)] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </section>

        {/* Featured Blog */}
        {featuredPost && pagination.currentPage === 1 && !hasFilters && (
          <section className="mb-14">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-6 w-1 rounded-full bg-[var(--accent)]" />
              <h2 className="text-xl font-bold">Featured Article</h2>
            </div>

            <Link
              href={`/blog/${featuredPost.slug}`}
              className="group grid overflow-hidden rounded-3xl border border-accent/20 bg-white/[0.025] shadow-[0_20px_70px_rgba(0,0,0,0.16)] transition duration-300 hover:border-accent/45 hover:bg-accent/[0.02] md:grid-cols-2"
            >
              <div className="relative min-h-[260px] overflow-hidden bg-white/[0.035]">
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
                <span className="mb-5 w-fit rounded-full border border-accent/30 bg-accent/[0.08] px-4 py-2 text-xs font-semibold tracking-wide text-accent">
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
              {hasFilters ? "Search Results" : "Latest Articles"}
            </h2>
          </div>

          {posts.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, index) => (
                <PostCard key={post._id} post={post} index={index} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-accent/15 bg-white/[0.025] px-6 py-20 text-center">
              <BookOpen
                size={45}
                className="mx-auto mb-5 text-[var(--accent)]"
              />
              <h2 className="mb-3 text-2xl font-bold">No Articles Found</h2>
              <p className="text-sm text-gray-400">
                No published articles match your search.
              </p>
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="mt-6 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-black"
                >
                  View All Articles
                </button>
              )}
            </div>
          )}
        </section>

        {/* URL-based Pagination */}
        {pagination.totalPages > 1 && (
          <nav
            aria-label="Blog pagination"
            className="mt-14 flex flex-wrap items-center justify-center gap-4"
          >
            {pagination.currentPage > 1 ? (
              <Link
                href={buildBlogUrl(
                  pagination.currentPage - 1,
                  initialSearch,
                  initialCategory,
                )}
                className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm transition hover:border-[var(--accent)]"
              >
                <ChevronLeft size={17} />
                Previous
              </Link>
            ) : (
              <span className="flex cursor-not-allowed items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm opacity-30">
                <ChevronLeft size={17} />
                Previous
              </span>
            )}

            <span className="text-sm text-gray-400">
              Page{" "}
              <span className="text-[var(--accent)]">
                {pagination.currentPage}
              </span>{" "}
              of {pagination.totalPages}
            </span>

            {pagination.currentPage < pagination.totalPages ? (
              <Link
                href={buildBlogUrl(
                  pagination.currentPage + 1,
                  initialSearch,
                  initialCategory,
                )}
                className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm transition hover:border-[var(--accent)]"
              >
                Next
                <ChevronRight size={17} />
              </Link>
            ) : (
              <span className="flex cursor-not-allowed items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm opacity-30">
                Next
                <ChevronRight size={17} />
              </span>
            )}
          </nav>
        )}
      </div>
    </main>
  );
}
