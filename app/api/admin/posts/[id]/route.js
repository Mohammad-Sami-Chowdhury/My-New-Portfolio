import { NextResponse } from "next/server";
import { z } from "zod";
import { cookies } from "next/headers";
import mongoose from "mongoose";

import { connectDB } from "../../../../lib/db";
import { verifyAdminToken } from "../../../../lib/auth";
import cloudinary from "../../../../lib/cloudinary";
import Post from "../../../../models/Post";
import { sendPushNotification } from "../../../../lib/pushNotifications";
import { hasSafeJsonShape, readJsonBody } from "../../../../lib/requestBody";
import { isSameOriginRequest } from "../../../../lib/requestSecurity";

// Admin Authentication
function isAdmin() {
  const token = cookies().get("admin_session")?.value;

  if (!token) return false;

  return Boolean(verifyAdminToken(token));
}

// Generate Slug
function generateSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

// Update Validation Schema
const updateSchema = z.object({
  title: z.string().trim().min(3).max(250).optional(),
  slug: z.string().trim().optional(),
  excerpt: z.string().trim().min(10).max(2000).optional(),
  content: z.record(z.unknown()).refine((value) => hasSafeJsonShape(value), "Blog content is too large or deeply nested.").optional(),

  coverImage: z.object({
    url: z.string().default(""),
    publicId: z.string().default(""),
    alt: z.string().optional().default(""),
  }).optional(),

  category: z.string().trim().min(1).optional(),
  tags: z.array(z.string().trim()).optional(),

  // Reading Time
  readingTime: z.coerce
    .number()
    .int()
    .min(1)
    .max(120)
    .optional(),

  status: z.enum(["draft", "published"]).optional(),
  featured: z.boolean().optional(),
  sendNotification: z.boolean().optional().default(false),
  seoTitle: z.string().max(70).optional(),
  seoDescription: z.string().max(160).optional(),
  seoKeywords: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
});

// ======================================
// GET: Fetch Single Post
// ======================================

export async function GET(request, { params }) {
  try {
    if (!isAdmin()) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!isSameOriginRequest(request)) return NextResponse.json({ success: false, message: "Invalid request origin." }, { status: 403 });

    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid post ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const post = await Post.findById(id).lean();

    if (!post) {
      return NextResponse.json(
        { success: false, message: "Post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      post,
    });

  } catch (error) {
    console.error("Get single post error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch post" },
      { status: 500 }
    );
  }
}

// ======================================
// PUT: Update Post + Replace Old Image
// ======================================

export async function PUT(request, { params }) {
  try {
    if (!isAdmin()) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid post ID" },
        { status: 400 }
      );
    }

    if (!isSameOriginRequest(request)) return NextResponse.json({ success: false, message: "Invalid request origin." }, { status: 403 });
    const parsed = await readJsonBody(request, 600 * 1024);
    if (!parsed.ok) {
      return NextResponse.json({ success: false, message: parsed.error }, { status: parsed.status });
    }

    const result = updateSchema.safeParse(parsed.data);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid post data",
          errors: result.error.flatten(),
        },
        { status: 400 }
      );
    }

    await connectDB();

    const post = await Post.findById(id);

    if (!post) {
      return NextResponse.json(
        { success: false, message: "Post not found" },
        { status: 404 }
      );
    }

    const data = result.data;
    const shouldSendNotification = data.sendNotification === true;
    delete data.sendNotification;

    // Generate Slug
    if (data.title && !data.slug) {
      data.slug = generateSlug(data.title);
    } else if (data.slug) {
      data.slug = generateSlug(data.slug);
    }

    // Check Duplicate Slug
    if (data.slug) {
      const existingPost = await Post.findOne({
        slug: data.slug,
        _id: { $ne: id },
      });

      if (existingPost) {
        return NextResponse.json(
          {
            success: false,
            message: "This slug is already in use",
          },
          { status: 409 }
        );
      }
    }

    if (data.featured === true && !post.featured) {
      const featuredCount = await Post.countDocuments({
        featured: true,
        _id: { $ne: id },
      });
      if (featuredCount >= 1) {
        return NextResponse.json(
          { success: false, message: "Only 1 blog post can be featured on the homepage. Unfeature the current post first." },
          { status: 400 }
        );
      }
    }

    // Store Previous Image Public ID
    const oldPublicId = post.coverImage?.publicId || "";

    // Keep track of the previous publishing status for the published date.
    const wasPublished = post.status === "published";

    // Update Post Data
    Object.assign(post, data);

    // Update Published Date
    if (data.status === "published" && !wasPublished) {
      post.publishedAt = new Date();
    }

    if (data.status === "draft") {
      post.publishedAt = null;
    }

    // Save Updated Post First
    await post.save();

    let pushNotification = null;
    // Send on any save of a published post when the admin explicitly opts in.
    if (post.status === "published" && shouldSendNotification) {
      try {
        pushNotification = await sendPushNotification({
          title: post.title,
          body: post.excerpt,
          url: `/blog/${post.slug}`,
          tag: `blog-${post._id}`,
        });
      } catch (pushError) {
        console.error("Blog push notification failed:", pushError);
        pushNotification = { sent: 0, failed: 0, error: pushError.message };
      }
    }

    // Get New Image Public ID
    const newPublicId = post.coverImage?.publicId || "";

    // Delete Previous Cloudinary Image
    if (
      oldPublicId &&
      oldPublicId !== newPublicId &&
      oldPublicId.startsWith("portfolio-blog/")
    ) {
      try {
        const deleteResult = await cloudinary.uploader.destroy(
          oldPublicId,
          {
            resource_type: "image",
          }
        );

        if (
          deleteResult.result !== "ok" &&
          deleteResult.result !== "not found"
        ) {
          console.error(
            "Old Cloudinary image deletion failed:",
            deleteResult
          );
        }
      } catch (deleteError) {
        console.error(
          "Cloudinary cleanup error:",
          deleteError
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: "Post updated successfully",
      post,
      pushNotification,
    });

  } catch (error) {
    console.error("Update post error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update post" },
      { status: 500 }
    );
  }
}

// ======================================
// DELETE: Delete Post
// ======================================

export async function DELETE(request, { params }) {
  try {
    if (!isAdmin()) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid post ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const post = await Post.findById(id);

    if (!post) {
      return NextResponse.json(
        { success: false, message: "Post not found" },
        { status: 404 }
      );
    }

    // Store Cover Image Public ID
    const publicId = post.coverImage?.publicId || "";

    // Delete Post From MongoDB
    await Post.findByIdAndDelete(id);

    // Delete Cover Image From Cloudinary
    if (
      publicId &&
      publicId.startsWith("portfolio-blog/")
    ) {
      try {
        const deleteResult = await cloudinary.uploader.destroy(
          publicId,
          {
            resource_type: "image",
          }
        );

        if (
          deleteResult.result !== "ok" &&
          deleteResult.result !== "not found"
        ) {
          console.error(
            "Cloudinary image deletion failed:",
            deleteResult
          );
        }
      } catch (deleteError) {
        console.error(
          "Cloudinary delete error:",
          deleteError
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: "Post deleted successfully",
    });

  } catch (error) {
    console.error("Delete post error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete post" },
      { status: 500 }
    );
  }
}
