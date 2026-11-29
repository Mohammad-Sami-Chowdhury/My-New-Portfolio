
import { NextResponse } from "next/server";
import { connectDB } from "../../lib/db";
import Post from "../../models/Post";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const homepageOnly = searchParams.get("homepage") === "true";
    if (homepageOnly) {
      const featuredPosts = await Post.aggregate([
        { $match: { status: "published" } },
        { $sample: { size: 3 } },
        {
          $project: {
            title: 1,
            slug: 1,
            excerpt: 1,
            coverImage: 1,
            category: 1,
            tags: 1,
            featured: 1,
            readingTime: 1,
            publishedAt: 1,
            createdAt: 1,
          },
        },
      ]);

      return NextResponse.json({ success: true, featuredPosts }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
    }

    const search = (searchParams.get("search") || "").trim();
    const category = (searchParams.get("category") || "").trim();
    if (search.length > 100 || category.length > 80) {
      return NextResponse.json({ success: false, message: "Search or category filter is too long." }, { status: 400 });
    }
    const requestedPage = Number(searchParams.get("page")) || 1;
    if (!Number.isInteger(requestedPage) || requestedPage < 1 || requestedPage > 500) {
      return NextResponse.json({ success: false, message: "Invalid page number." }, { status: 400 });
    }
    const page = requestedPage;
    const limit = Math.min(
      24,
      Math.max(1, Number(searchParams.get("limit")) || 9)
    );

    const filter = {
      status: "published",
    };

    if (category) {
      filter.category = category;
    }

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { excerpt: { $regex: escapedSearch, $options: "i" } },
        { tags: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    // Keep the featured article separate from the paginated article list
    // on the unfiltered blog page. Search/category results include it normally.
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

    const skip = (page - 1) * limit;

    const [posts, totalPosts, categories] = await Promise.all([
      Post.find(postsFilter)
        .select(
          "title slug excerpt coverImage category tags featured readingTime publishedAt createdAt"
        )
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Post.countDocuments(postsFilter),

      Post.distinct("category", { status: "published" }),
    ]);

    return NextResponse.json({
      success: true,
      featuredPost: shouldSeparateFeatured ? featuredPost : null,
      posts,
      categories: categories.sort(),
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalPosts / limit),
        totalPosts,
        limit,
      },
    }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });

  } catch (error) {
    console.error("Public blog API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch blog posts",
      },
      { status: 500 }
    );
  }
}
