import { createHmac } from "crypto";
import mongoose from "mongoose";
import { connectDB } from "./db";

const INDEX_KEY = "__portfolioRateLimitIndexPromise";

export async function rateLimit(request, { scope, limit = 10, windowMs = 60_000 }) {
  if (!scope || !Number.isInteger(limit) || limit < 1 || !Number.isInteger(windowMs) || windowMs < 1000) {
    throw new Error("Invalid rate limit configuration.");
  }

  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be configured to use API rate limiting.");
  }

  await connectDB();
  const collection = mongoose.connection.db.collection("api_rate_limits");

  if (!globalThis[INDEX_KEY]) {
    globalThis[INDEX_KEY] = collection.createIndex(
      { expiresAt: 1 },
      { expireAfterSeconds: 0, name: "api_rate_limits_ttl" }
    );
  }
  await globalThis[INDEX_KEY];

  // Trust only platform/proxy headers configured to be overwritten by the host.
  // X-Forwarded-For can be spoofed by arbitrary clients.
  const vercelIp = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  const proxyIp = request.headers.get("x-real-ip")?.trim();
  const ip = (process.env.VERCEL && vercelIp) || (!process.env.VERCEL && proxyIp) || "unknown";
  const ipHash = createHmac("sha256", secret).update(ip).digest("hex");
  const key = `${scope}:${ipHash}`;
  const now = new Date();
  const nextExpiry = new Date(now.getTime() + windowMs);
  const activeWindow = { $gt: ["$expiresAt", now] };

  await collection.updateOne(
    { _id: key },
    [{
      $set: {
        count: {
          $cond: [
            activeWindow,
            { $add: [{ $ifNull: ["$count", 0] }, 1] },
            1,
          ],
        },
        expiresAt: {
          $cond: [activeWindow, "$expiresAt", nextExpiry],
        },
      },
    }],
    { upsert: true }
  );

  const record = await collection.findOne(
    { _id: key },
    { projection: { count: 1, expiresAt: 1 } }
  );

  const retryAfter = Math.max(
    1,
    Math.ceil((new Date(record.expiresAt).getTime() - Date.now()) / 1000)
  );

  return {
    allowed: record.count <= limit,
    remaining: Math.max(0, limit - record.count),
    retryAfter,
  };
}
