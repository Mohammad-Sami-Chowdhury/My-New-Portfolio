import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "../../../../lib/db";
import { verifyAdminToken } from "../../../../lib/auth";
import cloudinary from "../../../../lib/cloudinary";
import Advertisement from "../../../../../models/Advertisement";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function isAdmin() {
  const cookieStore = await cookies();
  return Boolean(verifyAdminToken(cookieStore.get("admin_session")?.value));
}

const imageUrlSchema = z.string().url().max(2000).refine((value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && (url.hostname === "res.cloudinary.com" || url.hostname.endsWith(".cloudinary.com"));
  } catch {
    return false;
  }
}, "Please upload an image to Cloudinary.");

const updateSchema = z.object({
  imageUrl: imageUrlSchema,
  publicId: z.string().trim().min(1).max(255),
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
  enabled: z.boolean(),
}).refine((data) => data.endAt > data.startAt, {
  message: "End date and time must be after the start date and time.",
  path: ["endAt"],
});

function getStatus(ad, now = new Date()) {
  if (!ad.enabled) return "disabled";
  if (now < new Date(ad.startAt)) return "scheduled";
  if (now >= new Date(ad.endAt)) return "expired";
  return "active";
}

export async function PATCH(request, { params }) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ success: false, message: "Invalid advertisement ID." }, { status: 400 });
    }

    const parsed = updateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({
        success: false,
        message: "Invalid advertisement data.",
        errors: parsed.error.flatten(),
      }, { status: 400 });
    }

    await connectDB();
    const existing = await Advertisement.findById(id);
    if (!existing) {
      return NextResponse.json({ success: false, message: "Advertisement not found." }, { status: 404 });
    }

    const oldPublicId = existing.publicId;
    Object.assign(existing, parsed.data);
    await existing.save();

    if (oldPublicId && oldPublicId !== existing.publicId) {
      try {
        await cloudinary.uploader.destroy(oldPublicId, { resource_type: "image" });
      } catch (cleanupError) {
        console.error("Old advertisement image cleanup failed:", cleanupError);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Advertisement updated successfully.",
      advertisement: {
        ...existing.toObject(),
        _id: String(existing._id),
        status: getStatus(existing),
      },
    });
  } catch (error) {
    console.error("Update advertisement error:", error);
    return NextResponse.json({ success: false, message: "Failed to update advertisement." }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ success: false, message: "Invalid advertisement ID." }, { status: 400 });
    }

    await connectDB();
    const advertisement = await Advertisement.findByIdAndDelete(id);
    if (!advertisement) {
      return NextResponse.json({ success: false, message: "Advertisement not found." }, { status: 404 });
    }

    if (advertisement.publicId) {
      try {
        await cloudinary.uploader.destroy(advertisement.publicId, { resource_type: "image" });
      } catch (cleanupError) {
        console.error("Advertisement image cleanup failed:", cleanupError);
      }
    }

    return NextResponse.json({ success: true, message: "Advertisement deleted successfully." });
  } catch (error) {
    console.error("Delete advertisement error:", error);
    return NextResponse.json({ success: false, message: "Failed to delete advertisement." }, { status: 500 });
  }
}
