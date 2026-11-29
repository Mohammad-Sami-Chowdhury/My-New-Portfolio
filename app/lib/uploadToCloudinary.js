export async function uploadToCloudinary(
  file,
  signatureEndpoint = "/api/admin/uploads/signature"
) {
  if (!file) {
    throw new Error("Please select an image.");
  }

  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
    throw new Error("Only JPG, PNG, WebP, and AVIF images are allowed.");
  }

  // 5 MB maximum
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image size must be less than 5 MB.");
  }

  const signatureResponse = await fetch(signatureEndpoint, { method: "POST" });
  const signatureData = await signatureResponse.json();

  if (!signatureResponse.ok) {
    throw new Error(signatureData.message || "Upload authorization failed.");
  }

  const uploadData = new FormData();
  uploadData.append("file", file);
  uploadData.append("api_key", signatureData.apiKey);
  uploadData.append("timestamp", signatureData.timestamp);
  uploadData.append("folder", signatureData.folder);
  if (signatureData.public_id) {
    uploadData.append("public_id", signatureData.public_id);
  }
  if (signatureData.allowed_formats) {
    uploadData.append("allowed_formats", signatureData.allowed_formats);
  }
  uploadData.append("signature", signatureData.signature);

  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
    { method: "POST", body: uploadData }
  );
  const result = await uploadResponse.json();

  if (!uploadResponse.ok) {
    throw new Error(result.error?.message || "Image upload failed.");
  }

  return {
    url: result.secure_url,
    publicId: result.public_id,
    cleanupToken: signatureData.cleanupToken || null,
  };
}
