import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "../../lib/db";
import Review from "../../models/Review";
import { deleteReviewImage } from "../../lib/reviewImage";

export const dynamic = "force-dynamic";

const reviewSchema = z.object({
  name: z.string().trim().min(2).max(60),
  imageUrl: z.string().trim().url().max(2048),
  rating: z.coerce.number().int().min(1).max(5),
  review: z.string().trim().min(10).max(1200),
});

export async function GET() {
  try {
    await connectDB();
    const reviews = await Review.find({ status: "approved" })
      .sort({ createdAt: -1 })
      .select("name imageUrl rating review createdAt")
      .lean();

    return NextResponse.json({ success: true, reviews });
  } catch (error) {
    console.error("Public reviews fetch error:", error);
    return NextResponse.json({ success: false, message: "Unable to load reviews" }, { status: 500 });
  }
}

export async function POST(request) {
  let submittedImageUrl = "";
  try {
    const body = await request.json();
    submittedImageUrl = typeof body?.imageUrl === "string" ? body.imageUrl : "";
    const result = reviewSchema.safeParse(body);

    if (!result.success) {
      await deleteReviewImage(submittedImageUrl);
      return NextResponse.json(
        { success: false, message: "Please check your review details.", errors: result.error.flatten() },
        { status: 400 }
      );
    }

    await connectDB();
    await Review.create({ ...result.data, status: "pending" });

    return NextResponse.json(
      { success: true, message: "Thank you! Your review has been submitted and is waiting for approval." },
      { status: 201 }
    );
  } catch (error) {
    await deleteReviewImage(submittedImageUrl);
    console.error("Review submission error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to submit your review right now." },
      { status: 500 }
    );
  }
}
