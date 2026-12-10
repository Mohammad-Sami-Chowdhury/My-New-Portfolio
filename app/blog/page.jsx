import BlogListing from "./BlogListing";
import { connectDB } from "../lib/db";
import Post from "../models/Post";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 9;

export async function generateMetadata({ searchParams }) {
  const params = (await searchParams) || {};
  const page = Math.max(1, Number(params.page) || 1);
  const hasFilters = Boolean(params.search || params.category);

  return {
    title: "Blog",
    description:
      "Explore articles, tutorials, development tips, and insights by Mohammad Sami Chowdhury.",
    alternates: {
      canonical: hasFilters ? "/blog" : page > 1 ? `/blog?page=${page}` : "/blog",
    },
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializePost(post) {
  if (!post) return null;

  return {
    ...post,
    _id: String(post._id),
    publishedAt: post.publishedAt ? new Date(post.publishedAt).toISOString() : null,
    createdAt: post.createdAt ? new Date(post.createdAt).toISOString() : null,
  };
}

export default async function BlogPage({ searchParams }) {
  const params = (await searchParams) || {};
  const search = typeof params.search === "string" ? params.search.trim() : "";
  const category = typeof params.category === "string" ? params.category.trim() : "";
  const requestedPage = Math.max(1, Number(params.page) || 1);

  await connectDB();

  const filter = { status: "published" };

  if (category) {
    filter.category = category;
  }

  if (search) {
    const escapedSearch = escapeRegex(search);
    filter.$or = [
      { title: { $regex: escapedSearch, $options: "i" } },
      { excerpt: { $regex: escapedSearch, $options: "i" } },
      { tags: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  // Keep the featured article separate from the regular page-one results.
  const shouldSeparateFeatured = !search && !category;
  let featuredPost = null;
  const postsFilter = { ...filter };

  if (shouldSeparateFeatured) {
    featuredPost = await Post.findOne({
      status: "published",
      featured: true,
    })
      .select(
        "title slug excerpt coverImage category tags featured readingTime publishedAt createdAt"
      )
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean();

    if (featuredPost) {
      postsFilter._id = { $ne: featuredPost._id };
    }
  }

  const [totalPosts, totalArticles, categories] = await Promise.all([
    // Regular article count controls pagination; featured article is shown separately.
    Post.countDocuments(postsFilter),
    // Displayed total includes every matching published article, including featured.
    Post.countDocuments(filter),
    Post.distinct("category", { status: "published" }),
  ]);

  const totalPages = Math.ceil(totalPosts / PAGE_SIZE);
  const currentPage = Math.min(requestedPage, Math.max(totalPages, 1));
  const skip = (currentPage - 1) * PAGE_SIZE;

  const posts = await Post.find(postsFilter)
    .select(
      "title slug excerpt coverImage category tags featured readingTime publishedAt createdAt"
    )
    .sort({ publishedAt: -1, createdAt: -1 })
    .skip(skip)
    .limit(PAGE_SIZE)
    .lean();

  return (
    <BlogListing
      initialData={{
        posts: posts.map(serializePost),
        featuredPost: serializePost(shouldSeparateFeatured ? featuredPost : null),
        categories: categories.sort(),
        pagination: {
          currentPage,
          totalPages,
          totalPosts: totalArticles,
          limit: PAGE_SIZE,
        },
        search,
        category,
      }}
    />
  );
}
