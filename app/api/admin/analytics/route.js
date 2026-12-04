import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "../../../lib/db";
import { verifyAdminToken } from "../../../lib/auth";
import Project from "../../../models/Project";
import Post from "../../../models/Post";
import Review from "../../../models/Review";
import PageView from "../../../models/PageView";

export const dynamic = "force-dynamic";

const ALLOWED_RANGES = new Set([7, 30, 90, 365]);

async function isAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;
  return Boolean(token && verifyAdminToken(token));
}

function getDateRange(days) {
  const end = new Date();
  const start = new Date(end.getTime() - days * 24 * 60 * 60 * 1000);
  const previousStart = new Date(start.getTime() - days * 24 * 60 * 60 * 1000);

  return { start, end, previousStart };
}

export async function GET(request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const requestedRange = Number(
      new URL(request.url).searchParams.get("range") || 30
    );
    const days = ALLOWED_RANGES.has(requestedRange) ? requestedRange : 30;
    const { start, end, previousStart } = getDateRange(days);

    await connectDB();

    const currentViewFilter = { createdAt: { $gte: start, $lt: end } };
    const previousViewFilter = {
      createdAt: { $gte: previousStart, $lt: start },
    };

    const [
      totalProjects,
      publishedProjects,
      totalPosts,
      publishedPosts,
      totalReviews,
      approvedReviews,
      pendingReviews,
      pageViews,
      previousPageViews,
      dailyGroups,
      topPageGroups,
      blogPageGroups,
      sourceGroups,
    ] = await Promise.all([
      Project.countDocuments({}),
      Project.countDocuments({ status: "published" }),
      Post.countDocuments({}),
      Post.countDocuments({ status: "published" }),
      Review.countDocuments({}),
      Review.countDocuments({ status: "approved" }),
      Review.countDocuments({ status: "pending" }),
      PageView.countDocuments(currentViewFilter),
      PageView.countDocuments(previousViewFilter),
      PageView.aggregate([
        { $match: currentViewFilter },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            views: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      PageView.aggregate([
        { $match: currentViewFilter },
        { $group: { _id: "$path", views: { $sum: 1 } } },
        { $sort: { views: -1 } },
        { $limit: 10 },
      ]),
      PageView.aggregate([
        {
          $match: {
            ...currentViewFilter,
            path: { $regex: /^\/blog\/[^/]+\/?$/ },
          },
        },
        { $group: { _id: "$path", views: { $sum: 1 } } },
        { $sort: { views: -1 } },
        { $limit: 10 },
      ]),
      PageView.aggregate([
        { $match: currentViewFilter },
        { $group: { _id: "$source", views: { $sum: 1 } } },
        { $sort: { views: -1 } },
      ]),
    ]);

    const blogSlugs = blogPageGroups.map((item) =>
      item._id.slice("/blog/".length).replace(/\/$/, "")
    );
    const blogPosts = blogSlugs.length
      ? await Post.find({
          slug: { $in: blogSlugs },
          status: "published",
        })
          .select("slug title")
          .lean()
      : [];
    const blogTitleBySlug = new Map(
      blogPosts.map((post) => [post.slug, post.title])
    );
    const topBlogs = blogPageGroups
      .map((item) => {
        const slug = item._id.slice("/blog/".length).replace(/\/$/, "");
        return {
          slug,
          title: blogTitleBySlug.get(slug),
          views: item.views,
        };
      })
      .filter((item) => item.title);

    const dailyMap = new Map(
      dailyGroups.map((item) => [item._id, item.views])
    );
    const dailyViews = [];
    const cursor = new Date(
      Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate())
    );

    while (cursor < end) {
      const key = cursor.toISOString().slice(0, 10);
      dailyViews.push({ date: key, views: dailyMap.get(key) || 0 });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    const pageViewChange =
      previousPageViews > 0
        ? Math.round(((pageViews - previousPageViews) / previousPageViews) * 100)
        : pageViews > 0
          ? null
          : 0;

    return NextResponse.json(
      {
        success: true,
        range: days,
        generatedAt: new Date().toISOString(),
        summary: {
          totalProjects,
          publishedProjects,
          draftProjects: Math.max(0, totalProjects - publishedProjects),
          totalPosts,
          publishedPosts,
          draftPosts: Math.max(0, totalPosts - publishedPosts),
          totalReviews,
          approvedReviews,
          pendingReviews,
          pageViews,
          previousPageViews,
          pageViewChange,
        },
        dailyViews,
        topPages: topPageGroups.map((item) => ({
          path: item._id,
          views: item.views,
        })),
        topBlogs,
        trafficSources: sourceGroups.map((item) => ({
          source: item._id || "direct",
          views: item.views,
        })),
      },
      {
        headers: {
          "Cache-Control": "private, no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Admin analytics error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load analytics" },
      { status: 500 }
    );
  }
}
