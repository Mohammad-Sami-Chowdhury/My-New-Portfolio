import { NextResponse } from "next/server";
import { verifyAdminToken } from "../../../../../lib/auth";
import cloudinary from "../../../../../lib/cloudinary";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request) {
  try {
    const admin = verifyAdminToken(request.cookies.get("admin_session")?.value);
    if (!admin) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const timestamp = Math.round(Date.now() / 1000);
    const folder = "portfolio-advertisements";
    const allowed_formats = "jpg,jpeg,png,webp,avif";
    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder, allowed_formats },
      process.env.CLOUDINARY_API_SECRET
    );

    return NextResponse.json({
      timestamp,
      signature,
      folder,
      allowed_formats,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
    });
  } catch (error) {
    console.error("Advertisement upload signature error:", error);
    return NextResponse.json({ success: false, message: "Image upload authorization failed." }, { status: 500 });
  }
}
