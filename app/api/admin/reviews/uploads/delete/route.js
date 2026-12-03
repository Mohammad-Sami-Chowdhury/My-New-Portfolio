import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminToken } from "../../../../../lib/auth";
import { deleteReviewImage } from "../../../../../lib/reviewImage";

export async function POST(request) {
  try {
    const cookieStore = await cookies();
        const token = cookieStore.get("admin_session")?.value;
    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    const { imageUrl } = await request.json();
    await deleteReviewImage(imageUrl);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin review image cleanup error:", error);
    return NextResponse.json({ success: false, message: "Could not remove image" }, { status: 500 });
  }
}
