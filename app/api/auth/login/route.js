import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { createAdminToken } from "../../../lib/auth";
import { rateLimit } from "../../../lib/rateLimit";
import { readJsonBody } from "../../../lib/requestBody";
import { isSameOriginRequest } from "../../../lib/requestSecurity";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(128),
});

export async function POST(request) {
  try {
    if (!isSameOriginRequest(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
    const parsed = await readJsonBody(request, 4 * 1024);
    if (!parsed.ok) return NextResponse.json({ message: parsed.error }, { status: parsed.status });

    const rate = await rateLimit(request, {
      scope: "admin-login",
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { message: "Too many login attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfter) } }
      );
    }

    const result = loginSchema.safeParse(parsed.data);

    if (!result.success) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 400 }
      );
    }

    const { email, password } = result.data;
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const encodedHash = process.env.ADMIN_PASSWORD_HASH_BASE64?.trim();

    if (email.trim().toLowerCase() !== adminEmail || !encodedHash) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    const hash = Buffer.from(encodedHash, "base64").toString("utf8");
    if (!/^\$2[aby]\$12\$/.test(hash) || hash.length !== 60) {
      console.error("Invalid bcrypt hash configuration");
      return NextResponse.json(
        { message: "Server authentication configuration error" },
        { status: 500 }
      );
    }

    const isValid = await bcrypt.compare(password, hash);
    if (!isValid) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = createAdminToken();
    const response = NextResponse.json({
      success: true,
      message: "Login successful",
    });

    response.cookies.set("admin_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
