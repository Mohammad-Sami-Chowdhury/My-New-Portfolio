import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const publicKey = process.env.VAPID_PUBLIC_KEY || process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  if (!publicKey) {
    return NextResponse.json(
      { success: false, message: "Push notifications are not configured yet." },
      { status: 503 }
    );
  }

  return NextResponse.json({ success: true, publicKey });
}
