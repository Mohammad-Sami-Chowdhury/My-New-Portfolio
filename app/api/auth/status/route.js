
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminToken } from "../../../lib/auth";

export async function GET() {
  try {
    const cookieStore = await cookies();
        const token = cookieStore.get("admin_session")?.value;
    const admin = verifyAdminToken(token);

    return NextResponse.json(
      { authenticated: Boolean(admin) },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      { authenticated: false },
      { status: 200 }
    );
  }
}
