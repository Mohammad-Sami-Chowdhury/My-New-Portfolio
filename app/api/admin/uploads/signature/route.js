
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import cloudinary from "../../../../lib/cloudinary";
import { verifyAdminToken } from "../../../../lib/auth";
import { rateLimit } from "../../../../lib/rateLimit";
import { isSameOriginRequest } from "../../../../lib/requestSecurity";

export async function POST(request) {
  try {
    const token = request.cookies.get("admin_session")?.value;
    const admin = verifyAdminToken(token);
    if (!admin) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    if (!isSameOriginRequest(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
    const rate = await rateLimit(request, { scope: "admin-cloudinary-upload", limit: 30, windowMs: 60 * 60 * 1000 });
    if (!rate.allowed) return NextResponse.json({ message: "Too many upload attempts. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfter) } });

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const timestamp = Math.round(Date.now() / 1000);
    const folder = "portfolio-blog";
    const allowed_formats = "jpg,jpeg,png,webp,avif";
    const public_id = `image-${randomUUID()}`;

    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp,
        folder,
        public_id,
        allowed_formats,
      },
      process.env.CLOUDINARY_API_SECRET
    );

    return NextResponse.json({
      timestamp,
      signature,
      folder,
      public_id,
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
