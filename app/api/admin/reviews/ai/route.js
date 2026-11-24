import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminToken } from "../../../../../lib/auth";
import { generateReviewDraft } from "../../../../../lib/reviewAi";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const token = cookies().get("admin_session")?.value;
    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const review = await generateReviewDraft(body || {});
    return NextResponse.json({ success: true, review });
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status >= 500) console.error("Admin review AI error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Unable to prepare a review." },
      { status }
    );
  }
}
