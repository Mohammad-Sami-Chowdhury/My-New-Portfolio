import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/db";
import PushSubscription from "../../../../models/PushSubscription";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const body = await request.json();
    const subscription = body?.subscription;

    if (
      !subscription ||
      typeof subscription.endpoint !== "string" ||
      !subscription.endpoint.startsWith("https://") ||
      typeof subscription.keys?.p256dh !== "string" ||
      typeof subscription.keys?.auth !== "string"
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid push subscription." },
        { status: 400 }
      );
    }

    await connectDB();

    await PushSubscription.findOneAndUpdate(
      { endpoint: subscription.endpoint },
      {
        endpoint: subscription.endpoint,
        expirationTime: subscription.expirationTime || null,
        keys: {
          p256dh: subscription.keys.p256dh,
          auth: subscription.keys.auth,
        },
        userAgent: request.headers.get("user-agent") || "",
      },
      { upsert: true, new: true, runValidators: true }
    );

    return NextResponse.json({ success: true, message: "Notifications enabled." });
  } catch (error) {
    console.error("Save push subscription error:", error);
    return NextResponse.json(
      { success: false, message: "Could not enable notifications." },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();
    const endpoint = body?.endpoint;

    if (typeof endpoint !== "string" || !endpoint.startsWith("https://")) {
      return NextResponse.json({ success: false, message: "Invalid subscription." }, { status: 400 });
    }

    await connectDB();
    await PushSubscription.deleteOne({ endpoint });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Remove push subscription error:", error);
    return NextResponse.json({ success: false, message: "Could not disable notifications." }, { status: 500 });
  }
}
