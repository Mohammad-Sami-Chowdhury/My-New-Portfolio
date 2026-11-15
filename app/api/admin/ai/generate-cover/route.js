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

        const apiKey = process.env.OPENAI_API_KEY;

        if (!apiKey) {
            return NextResponse.json(
                {
                    success: false,
                    message: "OpenAI image generation is not configured. Add OPENAI_API_KEY to your server environment variables.",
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

        const prompt = `Create a premium editorial cover photograph/illustration for a professional technology and ideas blog.

Blog topic: ${topic}
Article title: ${title.slice(0, 180)}
Article summary: ${excerpt.slice(0, 300)}

Art direction:
- Wide landscape composition, 3:2 ratio, suitable for a modern blog cover.
- Sophisticated, visually striking, clean editorial design.
- Strong central visual metaphor directly related to the article topic.
- Deep charcoal and black background with restrained emerald green highlights (#00E187), subtle cinematic lighting, polished depth and texture.
- Keep the composition uncluttered with clear visual hierarchy and generous negative space.
- Photorealistic or refined 3D editorial artwork, whichever best suits the topic.
- No words, no letters, no typography, no logos, no watermarks, no UI screenshots.
- Do not depict unrelated subjects or generic stock-photo scenes.`;

        const imageResponse = await fetch("https://api.openai.com/v1/images/generations", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.5-flare",
                prompt,
                n: 1,
                size: "1536x1024",
                quality: "medium",
                output_format: "jpeg",
            }),
        });

        const imageData = await imageResponse.json();

        if (!imageResponse.ok) {
            console.error("OpenAI image API error:", imageData);
            return NextResponse.json(
                {
                    success: false,
                    message: imageData.error?.message || "The image provider could not generate a cover image.",
                },
                { status: 502 }
            );
        }

        const imageBase64 = imageData.data?.[0]?.b64_json;

        if (!imageBase64) {
            return NextResponse.json(
                { success: false, message: "The image provider returned an empty image. Please try again." },
                { status: 502 }
            );
        }

        return NextResponse.json({
            success: true,
            imageBase64,
            mimeType: "image/jpeg",
        });
    } catch (error) {
        console.error("AI cover generation error:", error);

        return NextResponse.json(
            { success: false, message: "Something went wrong while generating the cover image." },
            { status: 500 }
        );
    }
}
