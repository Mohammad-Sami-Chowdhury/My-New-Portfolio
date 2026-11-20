import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import Project from "../../../models/Project";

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

    return NextResponse.json({ success: true, project });
  } catch (error) {
    console.error("Public project detail API error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch project" },
      { status: 500 }
    );
  }
}
