
import { NextResponse } from "next/server";
import cloudinary from "../../../../lib/cloudinary";
import { verifyAdminToken } from "../../../../lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const token = request.cookies.get("admin_session")?.value;
    const admin = verifyAdminToken(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const timestamp = Math.round(Date.now() / 1000);
    const folder = "portfolio-blog";
    const allowed_formats = "jpg,jpeg,png,webp,avif";

    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp,
        folder,
        allowed_formats,
      },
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
    console.error("Cloudinary signature error:", error);

    return NextResponse.json(
      { message: "Image upload authorization failed" },
      { status: 500 }
    );
  }
}
