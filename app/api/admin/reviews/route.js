import { NextResponse } from "next/server";
import { z } from "zod";
import { cookies } from "next/headers";
import { connectDB } from "../../../lib/db";
import { verifyAdminToken } from "../../../lib/auth";
import Review from "../../../models/Review";
import { deleteReviewImage } from "../../../lib/reviewImage";
import { sendPushNotification } from "../../../lib/pushNotifications";
import { readJsonBody } from "../../../lib/requestBody";
import { isSameOriginRequest } from "../../../lib/requestSecurity";

export const dynamic = "force-dynamic";

function isAdmin() {
  const token = cookies().get("admin_session")?.value;
  return Boolean(token && verifyAdminToken(token));
}

const reviewSchema = z.object({
  name: z.string().trim().min(2).max(60),
  imageUrl: z.string().trim().url().max(2048).refine((value) => { try { const url = new URL(value); return url.protocol === "https:" && url.hostname === "res.cloudinary.com"; } catch { return false; } }),
  rating: z.coerce.number().int().min(1).max(5),
  review: z.string().trim().min(10).max(1200),
  status: z.enum(["pending", "approved", "rejected"]).default("approved"),
  sendNotification: z.boolean().default(false),
});

export async function GET() {
  try {
    if (!isAdmin()) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    await connectDB();
    const reviews = await Review.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, reviews });
  } catch (error) {
    console.error("Admin reviews fetch error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch reviews" }, { status: 500 });
  }
}

export async function POST(request) {
  let submittedImageUrl = "";
  try {
    if (!isAdmin()) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    if (!isSameOriginRequest(request)) return NextResponse.json({ success: false, message: "Invalid request origin." }, { status: 403 });
    const parsed = await readJsonBody(request, 12 * 1024);
    if (!parsed.ok) return NextResponse.json({ success: false, message: parsed.error }, { status: parsed.status });
    const body = parsed.data;
    submittedImageUrl = typeof body?.imageUrl === "string" ? body.imageUrl : "";
    const result = reviewSchema.safeParse(body);
    if (!result.success) {
      await deleteReviewImage(submittedImageUrl);
      return NextResponse.json(
        { success: false, message: "Invalid review data", errors: result.error.flatten() },
        { status: 400 }
      );
    }

    await connectDB();
    const { sendNotification: shouldSendNotification, ...reviewData } = result.data;
    const review = await Review.create(reviewData);

    let pushNotification = null;
    if (review.status === "approved" && shouldSendNotification) {
      try {
        pushNotification = await sendPushNotification({
          title: "A New Review on Sami Dev",
          body: `${review.name} shared a ${review.rating}-star review.`,
          url: "/#reviews",
          tag: `review-${review._id}`,
        });
      } catch (pushError) {
        console.error("Review push notification failed:", pushError);
        pushNotification = { sent: 0, failed: 0, error: pushError.message };
      }
    }

    return NextResponse.json({ success: true, message: "Review added successfully", review, pushNotification }, { status: 201 });
  } catch (error) {
    await deleteReviewImage(submittedImageUrl);
    console.error("Admin review create error:", error);
    return NextResponse.json({ success: false, message: "Failed to add review" }, { status: 500 });
  }
}
