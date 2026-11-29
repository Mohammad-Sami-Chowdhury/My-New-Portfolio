import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import cloudinary from "../../../../lib/cloudinary";
import { verifyAdminToken } from "../../../../lib/auth";
import { readJsonBody } from "../../../../lib/requestBody";
import { isSameOriginRequest } from "../../../../lib/requestSecurity";

export async function POST(request) {
    try {
        const token = cookies().get("admin_session")?.value;

        if (!token || !verifyAdminToken(token)) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        if (!isSameOriginRequest(request)) return NextResponse.json({ success: false, message: "Invalid request origin." }, { status: 403 });
        const parsed = await readJsonBody(request, 8 * 1024);
        if (!parsed.ok) return NextResponse.json({ success: false, message: parsed.error }, { status: parsed.status });
        const publicId = parsed.data?.publicId;

        // Restrict deletion to this app's blog-cover folder.
        if (
            typeof publicId !== "string" ||
            !publicId.startsWith("portfolio-blog/") ||
            publicId.includes("..") ||
            publicId.includes("\\")
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid cover image ID" },
                { status: 400 }
            );
        }

        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: "image",
        });

        if (result.result !== "ok" && result.result !== "not found") {
            console.error("Cloudinary cover cleanup returned:", result);

            return NextResponse.json(
                { success: false, message: "Cloudinary image could not be deleted" },
                { status: 502 }
            );
        }

        return NextResponse.json({
            success: true,
            message: result.result === "not found" ? "Image was already deleted" : "Image deleted",
        });
    } catch (error) {
        console.error("Cloudinary cover cleanup error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to delete Cloudinary image" },
            { status: 500 }
        );
    }
}
