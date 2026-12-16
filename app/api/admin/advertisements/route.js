import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { connectDB } from "../../../lib/db";
import { verifyAdminToken } from "../../../lib/auth";
import Advertisement from "../../../../models/Advertisement";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function isAdmin() {
  const cookieStore = await cookies();
  return Boolean(verifyAdminToken(cookieStore.get("admin_session")?.value));
}

const imageUrlSchema = z
  .string()
  .url()
  .max(2000)
  .refine((value) => {
    try {
      const url = new URL(value);
      return (
        url.protocol === "https:" &&
        (url.hostname === "res.cloudinary.com" || url.hostname.endsWith(".cloudinary.com"))
      );
    } catch {
      return false;
    }
  }, "Please upload an image to Cloudinary.");

const advertisementSchema = z
  .object({
    imageUrl: imageUrlSchema,
    publicId: z.string().trim().min(1).max(255),
    startAt: z.coerce.date(),
    endAt: z.coerce.date(),
    enabled: z.boolean().default(true),
  })
  .refine((data) => data.endAt > data.startAt, {
    message: "End date and time must be after the start date and time.",
    path: ["endAt"],
  });

function getStatus(ad, now = new Date()) {
  if (!ad.enabled) return "disabled";
  if (now < new Date(ad.startAt)) return "scheduled";
  if (now >= new Date(ad.endAt)) return "expired";
  return "active";
}

export async function GET() {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const advertisements = await Advertisement.find({})
      .sort({ createdAt: -1 })
      .lean();

    const now = new Date();
    const items = advertisements.map((ad) => ({
      ...ad,
      _id: String(ad._id),
      status: getStatus(ad, now),
    }));

    return NextResponse.json({
      success: true,
      advertisements: items,
      summary: {
        total: items.length,
        active: items.filter((ad) => ad.status === "active").length,
        scheduled: items.filter((ad) => ad.status === "scheduled").length,
        expired: items.filter((ad) => ad.status === "expired").length,
        disabled: items.filter((ad) => ad.status === "disabled").length,
      },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Fetch advertisements error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch advertisements." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const parsed = advertisementSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({
        success: false,
        message: "Invalid advertisement data.",
        errors: parsed.error.flatten(),
      }, { status: 400 });
    }

    await connectDB();
    const advertisement = await Advertisement.create(parsed.data);

    return NextResponse.json({
      success: true,
      message: "Advertisement created successfully.",
      advertisement: {
        ...advertisement.toObject(),
        _id: String(advertisement._id),
        status: getStatus(advertisement),
      },
    }, { status: 201 });
  } catch (error) {
    console.error("Create advertisement error:", error);
    return NextResponse.json({ success: false, message: "Failed to create advertisement." }, { status: 500 });
  }
}
