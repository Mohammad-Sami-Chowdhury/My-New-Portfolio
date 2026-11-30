"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Link2, Upload, X } from "lucide-react";
import { uploadToCloudinary } from "../../app/lib/uploadToCloudinary";
import Image from "next/image";
import { ResponsiveButton as Button, ResponsiveInput as Input } from "@/components/ResponsiveGlisse";

export default function ReviewImageField({
  value,
  onChange,
  uploadEndpoint,
  inputClass = "",
}) {
  const fileRef = useRef(null);
  const uploadedUrls = useRef(new Set());
  const cleanupTokens = useRef(new Map());
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const cleanupEndpoint = uploadEndpoint?.replace(/\/signature$/, "/delete");

  async function cleanupTemporaryImage(url) {
    if (!url || !uploadedUrls.current.has(url)) return;
    try {
      const response = await fetch(cleanupEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: url,
          cleanupToken: cleanupTokens.current.get(url) || undefined,
        }),
      });
      if (!response.ok) {
        throw new Error("Image cleanup was rejected.");
      }
      uploadedUrls.current.delete(url);
      cleanupTokens.current.delete(url);
    } catch (cleanupError) {
      console.error("Temporary review image cleanup failed:", cleanupError);
    }
  }

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setUploading(true);
    const previousValue = value;
    try {
      const uploaded = await uploadToCloudinary(file, uploadEndpoint);
      uploadedUrls.current.add(uploaded.url);
      if (uploaded.cleanupToken) {
        cleanupTokens.current.set(uploaded.url, uploaded.cleanupToken);
      }
      onChange(uploaded.url);
      await cleanupTemporaryImage(previousValue);
    } catch (err) {
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove() {
    const previousValue = value;
    onChange("");
    await cleanupTemporaryImage(previousValue);
  }

  return (
    <div className="space-y-3">
      <label className="mb-2 block text-sm font-medium text-zinc-300">
        Profile picture
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/5">
          {value ? (
            <Image
              src={value}
              alt="Profile preview"
              width={400}
              height={400}
              className="h-full w-full object-cover"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          ) : (
            <ImagePlus className="text-zinc-500" size={23} />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-200 transition hover:border-[var(--accent)] disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Upload size={16} />
            )}
            {uploading ? "Uploading..." : "Upload image"}
          </Button>
          {value && (
            <Button
              type="button"
              onClick={handleRemove}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-sm text-zinc-400 hover:text-red-300"
            >
              <X size={15} /> Remove
            </Button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={handleFile}
          className="hidden"
        />
      </div>
      <div className="relative">
        <Link2
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
        />
        <Input
          type="url"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
          placeholder="Or paste image URL (https://...)"
          className={`w-full py-3 pl-10 pr-4 text-sm text-white placeholder:text-zinc-600 ${inputClass}`}
        />
      </div>
      <p className="text-xs text-zinc-500">
        Upload JPG, PNG, WEBP or AVIF (maximum 5 MB), or use a direct image URL.
      </p>
      {error && (
        <p role="alert" className="text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
