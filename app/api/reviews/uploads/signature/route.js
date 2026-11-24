import { NextResponse } from "next/server";
import cloudinary from "../../../../lib/cloudinary";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const timestamp = Math.round(Date.now() / 1000);
    const folder = "portfolio-reviews";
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
    console.error("Public review image signature error:", error);
    return NextResponse.json({ message: "Image upload authorization failed" }, { status: 500 });
  }
}
