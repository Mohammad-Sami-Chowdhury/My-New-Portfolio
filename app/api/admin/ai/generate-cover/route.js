import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { verifyAdminToken } from "../../../../lib/auth";

function isAdmin() {
    const token = cookies().get("admin_session")?.value;

    if (!token) return false;

    return Boolean(verifyAdminToken(token));
}

export async function POST(request) {
    try {
        if (!isAdmin()) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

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

        const body = await request.json();
        const topic = typeof body.topic === "string" ? body.topic.trim() : "";
        const title = typeof body.title === "string" ? body.title.trim() : "";
        const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";

        if (!topic || topic.length > 1200) {
            return NextResponse.json(
                { success: false, message: "A valid blog topic is required." },
                { status: 400 }
            );
        }

        const prompt = `Create a premium editorial cover image for a professional technology and ideas blog.

Blog topic: ${topic}
Article title: ${title.slice(0, 180)}
Article summary: ${excerpt.slice(0, 300)}

Art direction:
- Wide landscape composition, approximately 3:2 ratio, suitable for a modern blog cover.
- Sophisticated, visually striking, clean editorial design.
- Strong central visual metaphor directly related to the article topic.
- Deep charcoal and black background with restrained emerald green highlights (#00E187), subtle cinematic lighting, polished depth and texture.
- Keep the composition uncluttered with clear visual hierarchy and generous negative space.
- Photorealistic or refined 3D editorial artwork, whichever best suits the topic.
- No words, no letters, no typography, no logos, no watermarks, no UI screenshots.
- Do not depict unrelated subjects or generic stock-photo scenes.`;

        const imageResponse = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${apiToken}`,
                },
                body: JSON.stringify({
                    prompt,
                    width: 1024,
                    height: 768,
                    num_steps: 4,
                }),
            }
        );

        const imageData = await imageResponse.json();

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

        if (!imageBase64) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Cloudflare returned an empty image. Please try again.",
                },
                { status: 502 }
            );
        }

        return NextResponse.json({
            success: true,
            imageBase64,
            mimeType: "image/png",
        });
    } catch (error) {
        console.error("AI cover generation error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong while generating the cover image.",
            },
            { status: 500 }
        );
    }
}
