import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "../../lib/db";
import Review from "../../models/Review";
import { rateLimit } from "../../lib/rateLimit";
import { readJsonBody } from "../../lib/requestBody";

export const dynamic = "force-dynamic";

const reviewSchema = z.object({
  name: z.string().trim().min(2).max(60),
  imageUrl: z.string().trim().url().max(2048).refine((value) => { try { const url = new URL(value); return url.protocol === "https:" && url.hostname === "res.cloudinary.com"; } catch { return false; } }, "Review images must be hosted securely on Cloudinary."),
  rating: z.coerce.number().int().min(1).max(5),
  review: z.string().trim().min(10).max(1200),
});

export async function GET() {
  try {
    await connectDB();
    const reviews = await Review.find({ status: "approved" })
      .sort({ createdAt: -1 })
      .select("name imageUrl rating review createdAt")
      .limit(60)
      .lean();

    return NextResponse.json({ success: true, reviews }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } });
  } catch (error) {
    console.error("Public reviews fetch error:", error);
    return NextResponse.json({ success: false, message: "Unable to load reviews" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const rate = await rateLimit(request, {
      scope: "public-review-submit",
      limit: 3,
      windowMs: 60 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, message: "You have submitted too many reviews. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfter) } }
      );
    }

    const parsed = await readJsonBody(request, 8 * 1024);
    if (!parsed.ok) return NextResponse.json({ success: false, message: parsed.error }, { status: parsed.status });
    const result = reviewSchema.safeParse(parsed.data);

    if (!result.success) {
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
    console.error("Review submission error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to submit your review right now." },
      { status: 500 }
    );
  }
}
