import { NextResponse } from "next/server";
import { deleteReviewImage } from "../../../../../lib/reviewImage";

export async function POST(request) {
  try {
    const { imageUrl } = await request.json();
    await deleteReviewImage(imageUrl);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Public review image cleanup error:", error);
    return NextResponse.json({ success: false, message: "Could not remove image" }, { status: 500 });
  }
}
