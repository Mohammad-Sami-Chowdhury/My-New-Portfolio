import { NextResponse } from "next/server";
import {
  deleteReviewImage,
  getReviewPublicId,
  verifyReviewImageCleanupToken,
} from "../../../../lib/reviewImage";
import { rateLimit } from "../../../../lib/rateLimit";

export async function POST(request) {
  try {
    const rate = await rateLimit(request, {
      scope: "review-image-cleanup",
      limit: 20,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, message: "Too many cleanup attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfter) } }
      );
    }

    const body = await request.json();
    const publicId = getReviewPublicId(body?.imageUrl);
    if (!publicId || !verifyReviewImageCleanupToken(publicId, body?.cleanupToken)) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired image cleanup authorization." },
        { status: 403 }
      );
    }

    await deleteReviewImage(body.imageUrl);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Public review image cleanup error:", error);
    return NextResponse.json({ success: false, message: "Could not remove image" }, { status: 500 });
  }
}
