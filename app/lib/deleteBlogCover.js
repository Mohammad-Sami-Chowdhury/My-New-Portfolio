export async function deleteBlogCover(publicId) {
    if (!publicId || !publicId.startsWith("portfolio-blog/")) {
        return;
    }

    const response = await fetch("/api/admin/uploads/delete", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ publicId }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Cloudinary image cleanup failed.");
    }

    return data;
}
