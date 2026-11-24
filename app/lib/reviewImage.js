import cloudinary from "./cloudinary";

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
