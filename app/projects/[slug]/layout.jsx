import { connectDB } from "../../lib/db";
import Project from "../../models/Project";

export async function generateMetadata({ params }) {
  try {
    const { slug } = await params;
    await connectDB();
    const project = await Project.findOne({ slug, status: "published" })
      .select("title seoTitle seoDescription seoKeywords excerpt coverImage")
      .lean();

    if (!project) {
      return {
        title: "Project Not Found",
        description: "This project may be unavailable.",
      };
    }

    const title = project.seoTitle || project.title;
    const description =
      project.seoDescription ||
      project.excerpt ||
      "Explore " + project.title + " by Mohammad Sami Chowdhury.";
    const image = project.coverImage?.url || undefined;

    return {
      title,
      description,
      keywords: Array.isArray(project.seoKeywords) ? project.seoKeywords : [],
      alternates: { canonical: "/projects/" + slug },
      openGraph: {
        type: "article",
        title,
        description,
        url: "/projects/" + slug,
        images: image ? [{ url: image, alt: project.title }] : undefined,
      },
      twitter: {
        card: image ? "summary_large_image" : "summary",
        title,
        description,
        images: image ? [image] : undefined,
      },
    };
  } catch (error) {
    console.error("Project metadata error:", error);
    return {
      title: "Project Details",
      description: "Explore project details, technologies, and development work by Mohammad Sami Chowdhury.",
    };
  }
}

export default function ProjectDetailsLayout({ children }) {
  return children;
}
