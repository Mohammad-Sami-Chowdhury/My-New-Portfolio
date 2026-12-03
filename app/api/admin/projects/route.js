import { NextResponse } from "next/server";
import { z } from "zod";
import { cookies } from "next/headers";

import { connectDB } from "../../../lib/db";
import { verifyAdminToken } from "../../../lib/auth";
import Project from "../../../models/Project";
import { sendPushNotification } from "../../../lib/pushNotifications";
import { sanitizeRichHtml } from "../../../lib/sanitizeRichHtml";

export const dynamic = "force-dynamic";

async function isAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

  if (!token) return false;

  return Boolean(verifyAdminToken(token));
}

const httpUrl = z
  .string()
  .trim()
  .url()
  .refine((value) => {
    try {
      return ["http:", "https:"].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }, "Only HTTP and HTTPS URLs are allowed.");

const optionalUrl = httpUrl.or(z.literal("")).optional().default("");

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
      url: httpUrl.or(z.literal("")).default(""),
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
    if (!(await isAdmin())) {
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
    if (!(await isAdmin())) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const result = projectSchema.safeParse(body);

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
    data.description = sanitizeRichHtml(data.description);
    if (data.description.length < 10) return NextResponse.json({ success: false, message: "Project description contains no supported content." }, { status: 400 });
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
      if (featuredCount >= 1) {
        return NextResponse.json(
          { success: false, message: "Only one project can be featured on the homepage. Unfeature the currently selected project first." },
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
