import { connectDB } from "./lib/db";
import Post from "./models/Post";
import Project from "./models/Project";

const SITE_URL = "https://mohammadsami.vercel.app";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const now = new Date();

  const staticPages = [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/resume`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/projects`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/services`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/reviews`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/snippets`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];

  await connectDB();

  const [posts, projects] = await Promise.all([
    Post.find({ status: "published" })
      .select("slug updatedAt publishedAt")
      .lean(),
    Project.find({ status: "published" })
      .select("slug updatedAt publishedAt")
      .lean(),
  ]);

  const blogPages = posts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.updatedAt || post.publishedAt || now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const projectPages = projects.map((project) => ({
    url: `${SITE_URL}/projects/${project.slug}`,
    lastModified: project.updatedAt || project.publishedAt || now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticPages, ...blogPages, ...projectPages];
}
