import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import cloudinary from "../../../../lib/cloudinary";
import { createReviewImageCleanupToken } from "../../../../lib/reviewImage";
import { rateLimit } from "../../../../lib/rateLimit";
import { isSameOriginRequest } from "../../../../lib/requestSecurity";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    if (!isSameOriginRequest(request)) return NextResponse.json({ success: false, message: "Invalid request origin." }, { status: 403 });
    const rate = await rateLimit(request, {
      scope: "review-image-signature",
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, message: "Too many upload attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfter) } }
      );
    }

    const timestamp = Math.round(Date.now() / 1000);
    const folder = "portfolio-reviews";
    const public_id = `review-${randomUUID()}`;
    const allowed_formats = "jpg,jpeg,png,webp,avif";
    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder, public_id, allowed_formats },
      process.env.CLOUDINARY_API_SECRET
    );

    return NextResponse.json({
      timestamp,
      signature,
      folder,
      public_id,
      allowed_formats,
      cleanupToken: createReviewImageCleanupToken(`${folder}/${public_id}`),
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
    });
  } catch (error) {
    console.error("Public review image signature error:", error);
    return NextResponse.json({ message: "Image upload authorization failed" }, { status: 500 });
  }
}
