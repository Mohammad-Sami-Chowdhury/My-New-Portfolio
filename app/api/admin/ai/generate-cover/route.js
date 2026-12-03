import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { verifyAdminToken } from "../../../../lib/auth";
import { rateLimit } from "../../../../lib/rateLimit";

async function isAdmin() {
    const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

    if (!token) return false;

    return Boolean(verifyAdminToken(token));
}

function detectImageMimeType(base64) {
    const bytes = Buffer.from(base64, "base64");

    // PNG signature
    if (
        bytes.length >= 8 &&
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47
    ) {
        return "image/png";
    }

    // JPEG signature
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
        return "image/jpeg";
    }

    // WebP signature
    if (
        bytes.length >= 12 &&
        bytes.toString("ascii", 0, 4) === "RIFF" &&
        bytes.toString("ascii", 8, 12) === "WEBP"
    ) {
        return "image/webp";
    }

    return null;
}

export async function POST(request) {
    try {
        if (!(await isAdmin())) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const rate = await rateLimit(request, { scope: "admin-ai-cover", limit: 2, windowMs: 15 * 60 * 1000 });
        if (!rate.allowed) return NextResponse.json({ success: false, message: "Cover generation limit reached. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfter) } });
        if (Number(request.headers.get("content-length") || 0) > 4096) return NextResponse.json({ success: false, message: "Request body is too large." }, { status: 413 });
        const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
        const apiToken = process.env.CLOUDFLARE_API_TOKEN;

        if (!accountId || !apiToken) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Cloudflare image generation is not configured. Add CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN to your server environment variables.",
                },
                { status: 500 }
            );
        }

        const rawBody = await request.text();
        if (Buffer.byteLength(rawBody, "utf8") > 4096) return NextResponse.json({ success: false, message: "Request body is too large." }, { status: 413 });
        let body; try { body = JSON.parse(rawBody); } catch { return NextResponse.json({ success: false, message: "Invalid JSON body." }, { status: 400 }); }
        if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ success: false, message: "Invalid request body." }, { status: 400 });
        const topic = typeof body.topic === "string" ? body.topic.trim() : "";
        const title = typeof body.title === "string" ? body.title.trim().slice(0, 180) : "";
        const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim().slice(0, 300) : "";

        if (!topic || topic.length > 1200) {
            return NextResponse.json(
                { success: false, message: "A valid blog topic is required." },
                { status: 400 }
            );
        }

        const prompt = `Create a premium, publication-ready editorial cover artwork for a professional technology and ideas blog.

Article topic: ${topic}
Article title: ${title.slice(0, 180)}
Article summary: ${excerpt.slice(0, 300)}

Creative direction:
- Build one clear, memorable visual concept that communicates the article's central idea.
- Use a sophisticated cinematic art direction with realistic materials, carefully controlled lighting, rich depth, and refined details.
- Choose photorealistic, high-end 3D, or conceptual editorial illustration based on what best communicates this specific topic.
- Use a wide 3:2 landscape composition with a strong focal point and balanced negative space.
- Use deep charcoal and black tones with restrained emerald accents (#00E187), unless another subtle palette better communicates the topic.
- Keep the scene visually clean, intentional, premium, and suitable for a professional publication.
- Avoid generic stock-photo aesthetics, random decorative objects, clutter, distorted details, and unrelated subjects.
- Do not include any text, letters, typography, logos, watermarks, borders, or UI screenshots.
- The final image must look like a professionally art-directed editorial cover, not a basic AI collage.`;

        // FLUX.2 Dev requires multipart/form-data, including prompt-only requests.
        // More inference steps improve detail but also increase generation cost and latency.
        const formData = new FormData();
        formData.append("prompt", prompt);
        formData.append("width", "1536");
        formData.append("height", "1024");
        formData.append("steps", "25");

        const imageResponse = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-2-dev`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${apiToken}`,
                },
                body: formData,
                cache: "no-store",
                signal: AbortSignal.timeout(120000),
            }
        );

        let imageData;

        try {
            imageData = await imageResponse.json();
        } catch {
            throw new Error("Cloudflare returned an unreadable response. Please try again.");
        }

        if (!imageResponse.ok || !imageData.success) {
            console.error("Cloudflare Workers AI error:", imageData.errors || imageData);
            const providerMessage = imageData.errors?.[0]?.message;

            return NextResponse.json(
                {
                    success: false,
                    message: providerMessage || "Cloudflare could not generate the cover image. Please check your account limits and API token.",
                },
                { status: 502 }
            );
        }

        const imageBase64 = imageData.result?.image;

        if (typeof imageBase64 !== "string" || imageBase64.length > 12 * 1024 * 1024 || !/^[A-Za-z0-9+/]+={0,2}$/.test(imageBase64)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Cloudflare returned an empty image. Please try again.",
                },
                { status: 502 }
            );
        }

        const mimeType = detectImageMimeType(imageBase64);
        if (!mimeType) return NextResponse.json({ success: false, message: "Cloudflare returned an unsupported image format." }, { status: 502 });
        return NextResponse.json({ success: true, imageBase64, mimeType });
    } catch (error) {
        console.error("AI cover generation error:", error);

        return NextResponse.json(
            {
                success: false,
                message: error.message || "Something went wrong while generating the cover image.",
            },
            { status: 500 }
        );
    }
}
