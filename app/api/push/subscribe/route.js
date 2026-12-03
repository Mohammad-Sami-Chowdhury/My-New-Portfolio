import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import PushSubscription from "../../../models/PushSubscription";
import { isValidPushEndpoint } from "../../../lib/pushEndpoint";
import { rateLimit } from "../../../lib/rateLimit";

const MAX_BODY_BYTES = 12 * 1024;

async function readJsonBody(request) {
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return { error: "Request body is too large." };
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return { error: "Request body is too large." };
  }

  try {
    return { body: JSON.parse(rawBody) };
  } catch {
    return { error: "Invalid JSON body." };
  }
}

async function enforceRateLimit(request) {
  const result = await rateLimit(request, {
    scope: "push-subscription",
    limit: 15,
    windowMs: 10 * 60 * 1000,
  });

  if (result.allowed) return null;

  return NextResponse.json(
    { success: false, message: "Too many requests. Please try again later." },
    {
      status: 429,
      headers: {
        "Retry-After": String(result.retryAfter),
        "Cache-Control": "no-store",
      },
    }
  );
}

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const limited = await enforceRateLimit(request);
    if (limited) return limited;

    const parsed = await readJsonBody(request);
    if (parsed.error) {
      return NextResponse.json(
        { success: false, message: parsed.error },
        { status: 400 }
      );
    }

    const subscription = parsed.body?.subscription;

    if (
      !subscription ||
      !isValidPushEndpoint(subscription.endpoint) ||
      typeof subscription.keys?.p256dh !== "string" ||
      typeof subscription.keys?.auth !== "string" ||
      subscription.keys.p256dh.length > 512 ||
      subscription.keys.auth.length > 512 ||
      (subscription.expirationTime !== null &&
        subscription.expirationTime !== undefined &&
        (typeof subscription.expirationTime !== "number" ||
          !Number.isFinite(subscription.expirationTime))) 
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
        userAgent: (request.headers.get("user-agent") || "").slice(0, 500),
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
    const limited = await enforceRateLimit(request);
    if (limited) return limited;

    const parsed = await readJsonBody(request);
    if (parsed.error) {
      return NextResponse.json(
        { success: false, message: parsed.error },
        { status: 400 }
      );
    }

    const endpoint = parsed.body?.endpoint;

    if (!isValidPushEndpoint(endpoint)) {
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
