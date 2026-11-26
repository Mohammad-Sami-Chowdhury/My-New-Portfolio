import { createHmac, timingSafeEqual } from "crypto";
import cloudinary from "./cloudinary";

function getCleanupSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be configured for review image cleanup.");
  }
  return secret;
}

export function createReviewImageCleanupToken(publicId) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac("sha256", getCleanupSecret())
    .update(`${timestamp}:${publicId}`)
    .digest("hex");
  return `${timestamp}.${signature}`;
}

export function verifyReviewImageCleanupToken(publicId, token) {
  if (typeof publicId !== "string" || !publicId.startsWith("portfolio-reviews/") ||
      typeof token !== "string") return false;

  const [timestampText, suppliedSignature, ...extra] = token.split(".");
  if (extra.length || !/^\d+$/.test(timestampText || "") ||
      !/^[a-f0-9]{64}$/i.test(suppliedSignature || "")) return false;

  const timestamp = Number(timestampText);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(timestamp) || timestamp > now + 60 || now - timestamp > 15 * 60) {
    return false;
  }

  try {
    const expected = createHmac("sha256", getCleanupSecret())
      .update(`${timestamp}:${publicId}`)
      .digest();
    const supplied = Buffer.from(suppliedSignature, "hex");
    return supplied.length === expected.length && timingSafeEqual(supplied, expected);
  } catch {
    return false;
  }
}

export function getReviewPublicId(imageUrl) {
  if (typeof imageUrl !== "string" || !imageUrl) return null;

  try {
    const url = new URL(imageUrl);
    if (url.hostname !== "res.cloudinary.com") return null;

    const match = url.pathname.match(/\/image\/upload\/(.+)$/);
    if (!match) return null;

    const path = match[1].replace(/^v\d+\//, "");
    const publicId = decodeURIComponent(path).replace(/\.[^/.]+$/, "");
    return publicId.startsWith("portfolio-reviews/") ? publicId : null;
  } catch {
    return null;
  }
}

export async function deleteReviewImage(imageUrl) {
  const publicId = getReviewPublicId(imageUrl);
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image", invalidate: true });
  } catch (error) {
    console.error("Review image cleanup error:", error);
  }
}
