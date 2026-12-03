import { NextResponse } from "next/server";
import { z } from "zod";
import { cookies } from "next/headers";
import mongoose from "mongoose";
import { connectDB } from "../../../../lib/db";
import { verifyAdminToken } from "../../../../lib/auth";
import Review from "../../../../models/Review";
import { deleteReviewImage } from "../../../../lib/reviewImage";
import { sendPushNotification } from "../../../../lib/pushNotifications";

async function isAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;
  return Boolean(token && verifyAdminToken(token));
}

const updateSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  imageUrl: z.string().trim().url().max(2048).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  review: z.string().trim().min(10).max(1200).optional(),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  sendNotification: z.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field is required",
});

export async function PATCH(request, { params }) {
  let submittedImageUrl = "";
  let previousImageUrl = "";
  try {
    if (!(await isAdmin())) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "Invalid review ID" }, { status: 400 });
    }

    const result = updateSchema.safeParse(await request.json());
    if (!result.success) {
      return NextResponse.json({ success: false, message: "Invalid review data", errors: result.error.flatten() }, { status: 400 });
    }

    await connectDB();
    const existing = await Review.findById(id);
    if (!existing) return NextResponse.json({ success: false, message: "Review not found" }, { status: 404 });

    previousImageUrl = existing.imageUrl;
    submittedImageUrl = result.data.imageUrl || "";
    const { sendNotification: shouldSendNotification, ...updateData } = result.data;
    const shouldNotify = existing.status !== "approved" && updateData.status === "approved" && shouldSendNotification;
    const review = await Review.findByIdAndUpdate(id, { $set: updateData }, { new: true, runValidators: true });
    if (!review) return NextResponse.json({ success: false, message: "Review not found" }, { status: 404 });

    if (submittedImageUrl && submittedImageUrl !== previousImageUrl) {
      await deleteReviewImage(previousImageUrl);
    }

    let pushNotification = null;
    if (shouldNotify) {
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

    return NextResponse.json({ success: true, message: "Review updated successfully", review, pushNotification });
  } catch (error) {
    if (submittedImageUrl && submittedImageUrl !== previousImageUrl) {
      await deleteReviewImage(submittedImageUrl);
    }
    console.error("Admin review update error:", error);
    return NextResponse.json({ success: false, message: "Failed to update review" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    if (!(await isAdmin())) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: "Invalid review ID" }, { status: 400 });
    }

    await connectDB();
    const review = await Review.findById(id);
    if (!review) return NextResponse.json({ success: false, message: "Review not found" }, { status: 404 });

    await Review.findByIdAndDelete(id);
    await deleteReviewImage(review.imageUrl);
    return NextResponse.json({ success: true, message: "Review deleted successfully" });
  } catch (error) {
    console.error("Admin review delete error:", error);
    return NextResponse.json({ success: false, message: "Failed to delete review" }, { status: 500 });
  }
}
