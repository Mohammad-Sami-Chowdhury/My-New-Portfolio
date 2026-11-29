import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import PushSubscription from "../../../models/PushSubscription";
import { isValidPushEndpoint } from "../../../lib/pushEndpoint";
import { rateLimit } from "../../../lib/rateLimit";
import { readJsonBody } from "../../../lib/requestBody";

export const dynamic = "force-dynamic";

function validateSubscription(value) {
  return Boolean(
    value &&
    isValidPushEndpoint(value.endpoint) &&
    value.keys &&
    typeof value.keys.p256dh === "string" &&
    /^[A-Za-z0-9_-]{20,256}$/.test(value.keys.p256dh) &&
    typeof value.keys.auth === "string" &&
    /^[A-Za-z0-9_-]{8,128}$/.test(value.keys.auth) &&
    (value.expirationTime == null ||
      (typeof value.expirationTime === "number" && Number.isFinite(value.expirationTime)))
  );
}

export async function POST(request) {
  try {
    const rate = await rateLimit(request, {
      scope: "public-push-subscribe",
      limit: 8,
      windowMs: 60 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, message: "Too many subscription attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfter) } }
      );
    }

    const parsed = await readJsonBody(request, 12 * 1024);
    if (!parsed.ok) {
      return NextResponse.json({ success: false, message: parsed.error }, { status: parsed.status });
    }

    const subscription = parsed.data?.subscription;
    if (!validateSubscription(subscription)) {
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
        expirationTime: subscription.expirationTime ?? null,
        keys: {
          p256dh: subscription.keys.p256dh,
          auth: subscription.keys.auth,
        },
        userAgent: (request.headers.get("user-agent") || "").slice(0, 300),
      },
      { upsert: true, returnDocument: "after", runValidators: true }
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
    const rate = await rateLimit(request, {
      scope: "public-push-unsubscribe",
      limit: 12,
      windowMs: 60 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, message: "Too many requests. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfter) } }
      );
    }

    const parsed = await readJsonBody(request, 8 * 1024);
    if (!parsed.ok) {
      return NextResponse.json({ success: false, message: parsed.error }, { status: parsed.status });
    }

    const endpoint = parsed.data?.endpoint;
    if (!isValidPushEndpoint(endpoint)) {
      return NextResponse.json({ success: false, message: "Invalid subscription." }, { status: 400 });
    }

    await connectDB();
    await PushSubscription.deleteOne({ endpoint });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Remove push subscription error:", error);
    return NextResponse.json(
      { success: false, message: "Could not disable notifications." },
      { status: 500 }
    );
  }
}
