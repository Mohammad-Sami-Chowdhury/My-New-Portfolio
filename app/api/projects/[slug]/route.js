import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import Project from "../../../models/Project";
import { sanitizeBlogHtml } from "../../../lib/sanitizeBlogHtml";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  try {
    const { slug } = await params;
    await connectDB();

    const project = await Project.findOne({
      slug,
      status: "published",
    })
      .select("title slug category excerpt description seoTitle seoDescription seoKeywords techStack coverImage liveUrl githubUrl featured publishedAt createdAt")
      .lean();

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found" },
        { status: 404 }
      );
    }

    project.description = sanitizeBlogHtml(project.description || "");
    return NextResponse.json({ success: true, project }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
  } catch (error) {
    console.error("Public project detail API error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch project" },
      { status: 500 }
    );
  }
}
