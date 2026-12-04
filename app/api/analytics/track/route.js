import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import { rateLimit } from "../../../lib/rateLimit";
import PageView from "../../../models/PageView";

export const dynamic = "force-dynamic";

const SITE_HOSTS = new Set([
  "mohammadsami.vercel.app",
  "mohammadsami.xyz",
  "www.mohammadsami.xyz",
]);

const SEARCH_HOSTS = [
  "google.",
  "bing.com",
  "duckduckgo.com",
  "search.yahoo.",
  "search.brave.com",
  "ecosia.org",
];

const SOCIAL_HOSTS = [
  "facebook.com",
  "instagram.com",
  "linkedin.com",
  "x.com",
  "twitter.com",
  "t.co",
  "youtube.com",
  "tiktok.com",
  "reddit.com",
];

function getReferrerDetails(value) {
  if (typeof value !== "string" || !value.trim()) {
    return { source: "direct", referrerHost: "" };
  }

  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");

    if (!host || SITE_HOSTS.has(host)) {
      return { source: "direct", referrerHost: "" };
    }

    if (SEARCH_HOSTS.some((item) => host.includes(item))) {
      return { source: "search", referrerHost: host };
    }

    if (SOCIAL_HOSTS.some((item) => host === item || host.endsWith("." + item))) {
      return { source: "social", referrerHost: host };
    }

    return { source: "referral", referrerHost: host };
  } catch {
    return { source: "direct", referrerHost: "" };
  }
}

export async function POST(request) {
  try {
    const limit = await rateLimit(request, {
      scope: "public-page-view",
      limit: 90,
      windowMs: 60_000,
    });

    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, message: "Too many requests" },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfter) },
        }
      );
    }

    const body = await request.json();
    if (typeof body?.path !== "string" || body.path.length > 200) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const parsedPath = new URL(body.path, "https://portfolio.invalid");
    if (
      parsedPath.origin !== "https://portfolio.invalid" ||
      !parsedPath.pathname.startsWith("/") ||
      parsedPath.pathname.startsWith("//")
    ) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const path = parsedPath.pathname;
    const excludedPrefixes = [
      "/admin",
      "/api",
      "/sami-control-room-7x9k",
      "/_next",
    ];

    if (
      excludedPrefixes.some(
        (prefix) => path === prefix || path.startsWith(prefix + "/")
      ) ||
      path === "/favicon.ico" ||
      path === "/robots.txt" ||
      path === "/sitemap.xml"
    ) {
      return NextResponse.json({ success: true, skipped: true });
    }

    const { source, referrerHost } = getReferrerDetails(body.referrer);
    await connectDB();
    await PageView.create({ path, source, referrerHost });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Page view tracking error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to record page view" },
      { status: 500 }
    );
  }
}
