import { NextResponse } from "next/server";
import { z } from "zod";
import { cookies } from "next/headers";
import mongoose from "mongoose";

import { connectDB } from "../../../../lib/db";
import { verifyAdminToken } from "../../../../lib/auth";
import cloudinary from "../../../../lib/cloudinary";
import Post from "../../../../models/Post";
import { sendPushNotification } from "../../../../lib/pushNotifications";

// Admin Authentication
async function isAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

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
const httpImageUrl = z.string().url().refine((value) => { try { return ["http:", "https:"].includes(new URL(value).protocol); } catch { return false; } }, "Only HTTP and HTTPS image URLs are allowed.");
const updateSchema = z.object({
  title: z.string().trim().min(3).max(180).optional(),
  slug: z.string().trim().max(180).optional(),
  excerpt: z.string().trim().min(10).max(300).optional(),
  content: z.record(z.unknown()).optional(),

  coverImage: z.object({
    url: httpImageUrl.max(2000).or(z.literal("")).default(""),
    publicId: z.string().default(""),
    alt: z.string().max(180).optional().default(""),
  }).optional(),

  category: z.preprocess((value) => value === undefined ? undefined : Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : value, z.array(z.string().trim().min(1)).min(1).max(10).refine((items) => items.join(", ").length <= 500, "Category must not exceed 500 characters.")).optional(),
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
  seoTitle: z.string().max(180).optional(),
  seoDescription: z.string().max(300).optional(),
  seoKeywords: z.array(z.string().trim().min(1)).max(20).refine((items) => items.join(", ").length <= 1500, "SEO keywords must not exceed 1500 characters.").optional(),
});

// ======================================
// GET: Fetch Single Post
// ======================================

export async function GET(request, { params }) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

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
    if (!(await isAdmin())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid post ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const result = updateSchema.safeParse(body);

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
    if (!(await isAdmin())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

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
