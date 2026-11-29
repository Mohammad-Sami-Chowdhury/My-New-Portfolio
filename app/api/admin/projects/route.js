import { NextResponse } from "next/server";
import { z } from "zod";
import { cookies } from "next/headers";

import { connectDB } from "../../../lib/db";
import { verifyAdminToken } from "../../../lib/auth";
import Project from "../../../models/Project";
import { sendPushNotification } from "../../../lib/pushNotifications";
import { readJsonBody } from "../../../lib/requestBody";
import { isSameOriginRequest } from "../../../lib/requestSecurity";
import { sanitizeBlogHtml } from "../../../lib/sanitizeBlogHtml";

export const dynamic = "force-dynamic";

function isAdmin() {
  const token = cookies().get("admin_session")?.value;

  if (!token) return false;

  return Boolean(verifyAdminToken(token));
}

const optionalUrl = z
  .string()
  .trim()
  .url()
  .or(z.literal(""))
  .optional()
  .default("");

const projectSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().optional(),
  category: z.string().trim().max(80).default("Project"),
  excerpt: z.string().trim().min(10).max(300),
  description: z.string().trim().min(10).max(20000),
  techStack: z.array(z.string().trim().min(1)).default([]),
  seoTitle: z.string().trim().max(180).default(""),
  seoDescription: z.string().trim().max(320).default(""),
  seoKeywords: z.array(z.string().trim().min(1).max(80)).max(20).default([]),

  coverImage: z
    .object({
      url: z.string().trim().url().or(z.literal("")).default(""),
      publicId: z.string().trim().default(""),
      alt: z.string().trim().max(180).default(""),
    })
    .default({}),

  liveUrl: optionalUrl,
  githubUrl: optionalUrl,
  status: z.enum(["draft", "published"]).default("draft"),
  featured: z.boolean().default(false),
  sendNotification: z.boolean().default(false),
});

function generateSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

// GET: Fetch all projects for admin
export async function GET() {
  try {
    if (!isAdmin()) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const projects = await Project.find({})
      .sort({ updatedAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("Fetch projects error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

// POST: Create a project
export async function POST(request) {
  try {
    if (!isAdmin()) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!isSameOriginRequest(request)) return NextResponse.json({ success: false, message: "Invalid request origin." }, { status: 403 });
    const parsed = await readJsonBody(request, 48 * 1024);
    if (!parsed.ok) return NextResponse.json({ success: false, message: parsed.error }, { status: parsed.status });
    const result = projectSchema.safeParse(parsed.data);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid project data",
          errors: result.error.flatten(),
        },
        { status: 400 }
      );
    }

    await connectDB();

    const data = result.data;
    data.description = sanitizeBlogHtml(data.description);
    const shouldSendNotification = data.sendNotification === true;
    delete data.sendNotification;
    const slug = generateSlug(data.slug || data.title);

    if (!slug) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid slug" },
        { status: 400 }
      );
    }

    if (data.featured) {
      const featuredCount = await Project.countDocuments({ featured: true });
      if (featuredCount >= 3) {
        return NextResponse.json(
          { success: false, message: "You can feature a maximum of 3 projects on the homepage. Unfeature one first." },
          { status: 400 }
        );
      }
    }

    const existingProject = await Project.findOne({ slug });

    if (existingProject) {
      return NextResponse.json(
        { success: false, message: "A project with this slug already exists" },
        { status: 409 }
      );
    }

    const project = await Project.create({
      ...data,
      slug,
      publishedAt: data.status === "published" ? new Date() : null,
    });

    let pushNotification = null;
    if (data.status === "published" && shouldSendNotification) {
      try {
        pushNotification = await sendPushNotification({
          title: data.title,
          body: data.excerpt,
          url: `/projects/${slug}`,
          tag: `project-${project._id}`,
        });
      } catch (pushError) {
        console.error("Project push notification failed:", pushError);
        pushNotification = { sent: 0, failed: 0, error: pushError.message };
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Project created successfully",
        project,
        pushNotification,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create project error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create project" },
      { status: 500 }
    );
  }
}
