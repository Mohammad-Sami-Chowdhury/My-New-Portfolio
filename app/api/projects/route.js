import { NextResponse } from "next/server";
import { connectDB } from "../../lib/db";
import Project from "../../models/Project";
import { sanitizeBlogHtml } from "../../lib/sanitizeBlogHtml";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    if (search.length > 100 || category.length > 80) {
      return NextResponse.json({ success: false, message: "Search or category filter is too long." }, { status: 400 });
    }

    const homepageOnly = searchParams.get("homepage") === "true";
    const filter = { status: "published" };
    if (category) filter.category = category;

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^\$\{\}()|[\]\\]/g,
        "\\$&"
      );
      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { excerpt: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } },
        { category: { $regex: escapedSearch, $options: "i" } },
        { techStack: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const projectsQuery = homepageOnly
      ? Project.aggregate([
          { $match: filter },
          { $sample: { size: 3 } },
          {
            $project: {
              title: 1,
              slug: 1,
              category: 1,
              excerpt: 1,
              description: 1,
              techStack: 1,
              coverImage: 1,
              liveUrl: 1,
              githubUrl: 1,
              featured: 1,
              publishedAt: 1,
              createdAt: 1,
            },
          },
        ])
      : Project.find(filter)
          .select("title slug category excerpt description techStack coverImage liveUrl githubUrl featured publishedAt createdAt")
          .sort({ featured: -1, publishedAt: -1, createdAt: -1 })
          .limit(60)
          .lean();

    const [projects, categories] = await Promise.all([
      projectsQuery,
      Project.distinct("category", { status: "published" }),
    ]);

    const safeProjects = projects.map((project) => ({ ...project, description: sanitizeBlogHtml(project.description || "") }));

    return NextResponse.json(
      { success: true, projects: safeProjects, categories: categories.sort(), count: safeProjects.length },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }
    );
  } catch (error) {
    console.error("Public projects API error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch projects" }, { status: 500 });
  }
}
