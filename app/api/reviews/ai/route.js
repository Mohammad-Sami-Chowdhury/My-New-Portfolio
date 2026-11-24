import { NextResponse } from "next/server";
import { generateReviewDraft } from "../../../lib/reviewAi";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const body = await request.json();
    const review = await generateReviewDraft(body || {});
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
