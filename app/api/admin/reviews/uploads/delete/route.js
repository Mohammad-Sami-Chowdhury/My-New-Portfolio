import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminToken } from "../../../../../lib/auth";
import { deleteReviewImage } from "../../../../../lib/reviewImage";
import { readJsonBody } from "../../../../../lib/requestBody";
import { isSameOriginRequest } from "../../../../../lib/requestSecurity";

export async function POST(request) {
  try {
    const token = cookies().get("admin_session")?.value;
    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    if (!isSameOriginRequest(request)) return NextResponse.json({ success: false, message: "Invalid request origin." }, { status: 403 });
    const parsed = await readJsonBody(request, 8 * 1024);
    if (!parsed.ok) return NextResponse.json({ success: false, message: parsed.error }, { status: parsed.status });
    const imageUrl = parsed.data?.imageUrl;
    await deleteReviewImage(imageUrl);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin review image cleanup error:", error);
    return NextResponse.json({ success: false, message: "Could not remove image" }, { status: 500 });
  }
}
