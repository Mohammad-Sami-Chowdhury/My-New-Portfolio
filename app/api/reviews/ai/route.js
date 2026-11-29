import { NextResponse } from "next/server";
import { generateReviewDraft } from "../../../lib/reviewAi";
import { rateLimit } from "../../../lib/rateLimit";
import { readJsonBody } from "../../../lib/requestBody";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const rate = await rateLimit(request, {
      scope: "public-review-ai",
      limit: 5,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, message: "Too many AI requests. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfter) } }
      );
    }

    const parsed = await readJsonBody(request, 8 * 1024);
    if (!parsed.ok) return NextResponse.json({ success: false, message: parsed.error }, { status: parsed.status });
    const review = await generateReviewDraft(parsed.data || {});
    return NextResponse.json({ success: true, review });
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status >= 500) console.error("Public review AI error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Unable to prepare a review." },
      { status }
    );
  }
}
