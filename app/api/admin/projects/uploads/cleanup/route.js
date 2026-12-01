import { NextResponse } from "next/server";
import { verifyAdminToken } from "../../../../../lib/auth";
import cloudinary from "../../../../../lib/cloudinary";

export async function POST(request) {
  try {
    const token = request.cookies.get("admin_session")?.value;
    if (!verifyAdminToken(token)) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const publicId = typeof body.publicId === "string" ? body.publicId.trim() : "";

    // Restrict cleanup to assets uploaded into this feature's folder.
    if (!publicId.startsWith("portfolio-projects/") || publicId.length > 255) {
      return NextResponse.json({ success: false, message: "Invalid project image ID" }, { status: 400 });
    }

    const result = await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    if (result.result !== "ok" && result.result !== "not found") {
      return NextResponse.json({ success: false, message: "Image cleanup failed" }, { status: 502 });
    }

    return NextResponse.json({ success: true, result: result.result });
  } catch (error) {
    console.error("Pending project image cleanup error:", error);
    return NextResponse.json({ success: false, message: "Image cleanup failed" }, { status: 500 });
  }
}
