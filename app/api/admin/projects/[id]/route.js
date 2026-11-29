import { NextResponse } from "next/server";
import { z } from "zod";
import { cookies } from "next/headers";
import mongoose from "mongoose";

import { connectDB } from "../../../../lib/db";
import { verifyAdminToken } from "../../../../lib/auth";
import cloudinary from "../../../../lib/cloudinary";
import Project from "../../../../models/Project";
import { sendPushNotification } from "../../../../lib/pushNotifications";
import { readJsonBody } from "../../../../lib/requestBody";
import { isSameOriginRequest } from "../../../../lib/requestSecurity";
import { sanitizeBlogHtml } from "../../../../lib/sanitizeBlogHtml";

function isAdmin() {
  const token = cookies().get("admin_session")?.value;
  if (!token) return false;
  return Boolean(verifyAdminToken(token));
}

function generateSlug(value) {
  return value.toLowerCase().trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const optionalUrl = z.string().trim().url().or(z.literal("")).optional();

const updateSchema = z.object({
  title: z.string().trim().min(3).max(180).optional(),
  slug: z.string().trim().optional(),
  category: z.string().trim().max(80).optional(),
  excerpt: z.string().trim().min(10).max(300).optional(),
  description: z.string().trim().min(10).max(20000).optional(),
  techStack: z.array(z.string().trim().min(1)).optional(),
  seoTitle: z.string().trim().max(180).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  seoKeywords: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
  coverImage: z.object({
    url: z.string().trim().url().or(z.literal("")),
    publicId: z.string().trim(),
    alt: z.string().trim().max(180).optional().default(""),
  }).optional(),
  liveUrl: optionalUrl,
  githubUrl: optionalUrl,
  status: z.enum(["draft", "published"]).optional(),
  featured: z.boolean().optional(),
  sendNotification: z.boolean().optional().default(false),
});

export async function GET(request, { params }) {
  try {
    if (!isAdmin()) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "Invalid project ID" }, { status: 400 });
    await connectDB();
    const project = await Project.findById(id).lean();
    if (!project) return NextResponse.json({ success: false, message: "Project not found" }, { status: 404 });
    return NextResponse.json({ success: true, project });
  } catch (error) {
    console.error("Get project error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch project" }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    if (!isAdmin()) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "Invalid project ID" }, { status: 400 });

    if (!isSameOriginRequest(request)) return NextResponse.json({ success: false, message: "Invalid request origin." }, { status: 403 });
    const parsed = await readJsonBody(request, 48 * 1024);
    if (!parsed.ok) return NextResponse.json({ success: false, message: parsed.error }, { status: parsed.status });
    const result = updateSchema.safeParse(parsed.data);
    if (!result.success) return NextResponse.json({
      success: false, message: "Invalid project data", errors: result.error.flatten(),
    }, { status: 400 });

    await connectDB();
    const project = await Project.findById(id);
    if (!project) return NextResponse.json({ success: false, message: "Project not found" }, { status: 404 });

    const data = result.data;
    if (typeof data.description === "string") data.description = sanitizeBlogHtml(data.description);
    const shouldSendNotification = data.sendNotification === true;
    delete data.sendNotification;
    if (data.title && !data.slug) data.slug = generateSlug(data.title);
    else if (data.slug) data.slug = generateSlug(data.slug);

    if (data.slug) {
      const existing = await Project.findOne({ slug: data.slug, _id: { $ne: id } });
      if (existing) return NextResponse.json({ success: false, message: "This project slug is already in use" }, { status: 409 });
    }

    if (data.featured === true && !project.featured) {
      const featuredCount = await Project.countDocuments({
        featured: true,
        _id: { $ne: id },
      });
      if (featuredCount >= 3) {
        return NextResponse.json(
          { success: false, message: "You can feature a maximum of 3 projects on the homepage. Unfeature one first." },
          { status: 400 }
        );
      }
    }

    const oldPublicId = project.coverImage?.publicId || "";
    const wasPublished = project.status === "published";
    Object.assign(project, data);

    if (data.status === "published" && !wasPublished) project.publishedAt = new Date();
    if (data.status === "draft") project.publishedAt = null;

    await project.save();

    let pushNotification = null;
    // Send on any save of a published project when the admin explicitly opts in.
    if (project.status === "published" && shouldSendNotification) {
      try {
        pushNotification = await sendPushNotification({
          title: project.title,
          body: project.excerpt,
          url: `/projects/${project.slug}`,
          tag: `project-${project._id}`,
        });
      } catch (pushError) {
        console.error("Project push notification failed:", pushError);
        pushNotification = { sent: 0, failed: 0, error: pushError.message };
      }
    }

    const newPublicId = project.coverImage?.publicId || "";
    if (oldPublicId && oldPublicId !== newPublicId && oldPublicId.startsWith("portfolio-projects/")) {
      try {
        await cloudinary.uploader.destroy(oldPublicId, { resource_type: "image" });
      } catch (deleteError) {
        console.error("Old project image cleanup error:", deleteError);
      }
    }

    return NextResponse.json({ success: true, message: "Project updated successfully", project, pushNotification });
  } catch (error) {
    console.error("Update project error:", error);
    return NextResponse.json({ success: false, message: "Failed to update project" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    if (!isAdmin()) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    if (!isSameOriginRequest(request)) return NextResponse.json({ success: false, message: "Invalid request origin." }, { status: 403 });
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "Invalid project ID" }, { status: 400 });

    await connectDB();
    const project = await Project.findById(id);
    if (!project) return NextResponse.json({ success: false, message: "Project not found" }, { status: 404 });

    const publicId = project.coverImage?.publicId || "";
    await Project.findByIdAndDelete(id);

    if (publicId && publicId.startsWith("portfolio-projects/")) {
      try {
        await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
      } catch (deleteError) {
        console.error("Project image deletion error:", deleteError);
      }
    }

    return NextResponse.json({ success: true, message: "Project deleted successfully" });
  } catch (error) {
    console.error("Delete project error:", error);
    return NextResponse.json({ success: false, message: "Failed to delete project" }, { status: 500 });
  }
}
