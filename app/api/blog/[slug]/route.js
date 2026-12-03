
import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import Post from "../../../models/Post";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  try {
    await connectDB();

    const { slug } = await params;

    const post = await Post.findOne({
      slug,
      status: "published",
    }).lean();

    if (!post) {
      return NextResponse.json(
        {
          success: false,
          message: "Blog post not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      post,
    });

  } catch (error) {
    console.error("Single blog API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch blog post",
      },
      { status: 500 }
    );
  }
}
