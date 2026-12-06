
import { NextResponse } from "next/server";
import { z } from "zod";
import { cookies } from "next/headers";

import { connectDB } from "../../../lib/db";
import { verifyAdminToken } from "../../../lib/auth";
import Post from "../../../models/Post";
import { sendPushNotification } from "../../../lib/pushNotifications";

// Validate admin session
async function isAdmin() {
    const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

    if (!token) return false;

    return Boolean(verifyAdminToken(token));
}

// Create post validation schema
const httpImageUrl = z.string().url().refine((value) => { try { return ["http:", "https:"].includes(new URL(value).protocol); } catch { return false; } }, "Only HTTP and HTTPS image URLs are allowed.");
const postSchema = z.object({
    title: z.string().trim().min(3).max(180),
    slug: z.string().trim().max(180).optional(),
    excerpt: z.string().trim().min(10).max(300),
    content: z.record(z.unknown()),

    coverImage: z.object({
        url: httpImageUrl.max(2000),
        publicId: z.string().default(""),
        alt: z.string().max(180).optional().default(""),
    }).optional(),

    category: z.preprocess((value) => Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : value, z.array(z.string().trim().min(1)).min(1).max(10).refine((items) => items.join(", ").length <= 500, "Category must not exceed 500 characters.")),
    tags: z.array(z.string().trim()).default([]),
    status: z.enum(["draft", "published"]).default("draft"),
    featured: z.boolean().default(false),
    sendNotification: z.boolean().default(false),

    // Reading Time
    readingTime: z.coerce
        .number()
        .int()
        .min(1)
        .max(120)
        .default(1),

    seoTitle: z.string().max(180).optional().default(""),
    seoDescription: z.string().max(300).optional().default(""),
    seoKeywords: z.array(z.string().trim().min(1)).max(20).refine((items) => items.join(", ").length <= 1500, "SEO keywords must not exceed 1500 characters.").default([]),
});

// Generate URL-friendly slug
function generateSlug(value) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}

// GET: Fetch all admin posts
export async function GET() {
    try {
        if (!(await isAdmin())) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        await connectDB();

        const posts = await Post.find({})
            .sort({ updatedAt: -1 })
            .lean();

        return NextResponse.json({
            success: true,
            count: posts.length,
            posts,
        });

    } catch (error) {
        console.error("Fetch posts error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch posts" },
            { status: 500 }
        );
    }
}

// POST: Create a new post
export async function POST(request) {
    try {
        if (!(await isAdmin())) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();

        const result = postSchema.safeParse(body);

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

        const data = result.data;
        const shouldSendNotification = data.sendNotification === true;
        delete data.sendNotification;

        const slug = generateSlug(data.slug || data.title);

        if (!slug) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please provide a valid slug",
                },
                { status: 400 }
            );
        }

        if (data.featured) {
            const featuredCount = await Post.countDocuments({ featured: true });
            if (featuredCount >= 1) {
                return NextResponse.json(
                    { success: false, message: "Only 1 blog post can be featured on the homepage. Unfeature the current post first." },
                    { status: 400 }
                );
            }
        }

        const existingPost = await Post.findOne({ slug });

        if (existingPost) {
            return NextResponse.json(
                {
                    success: false,
                    message: "A post with this slug already exists",
                },
                { status: 409 }
            );
        }

        const post = await Post.create({
            ...data,
            slug,
            readingTime: data.readingTime,
            publishedAt:
                data.status === "published" ? new Date() : null,
        });

        let pushNotification = null;
        if (data.status === "published" && shouldSendNotification) {
            try {
                pushNotification = await sendPushNotification({
                    title: data.title,
                    body: data.excerpt,
                    url: `/blog/${slug}`,
                    tag: `blog-${post._id}`,
                });
            } catch (pushError) {
                console.error("Blog push notification failed:", pushError);
                pushNotification = { sent: 0, failed: 0, error: pushError.message };
            }
        }

        return NextResponse.json(
            {
                success: true,
                message: "Post created successfully",
                post,
                pushNotification,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Create post error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to create post",
            },
            { status: 500 }
        );
    }
}
