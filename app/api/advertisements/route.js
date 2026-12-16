import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import Advertisement from "../../../models/Advertisement";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    await connectDB();
    const now = new Date();
    const advertisements = await Advertisement.find({
      enabled: true,
      startAt: { $lte: now },
      endAt: { $gt: now },
    })
      .select("_id imageUrl startAt endAt updatedAt")
      .sort({ startAt: 1, createdAt: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      advertisements: advertisements.map((ad) => ({
        id: String(ad._id),
        imageUrl: ad.imageUrl,
        updatedAt: ad.updatedAt,
      })),
    }, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
        Pragma: "no-cache",
      },
    });
  } catch (error) {
    console.error("Public advertisements error:", error);
    return NextResponse.json({ success: false, advertisements: [] }, {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
