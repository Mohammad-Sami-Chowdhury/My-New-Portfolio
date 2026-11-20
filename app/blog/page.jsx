import BlogListing from "./BlogListing";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Blog",
  description:
    "Explore articles, tutorials, development tips, and insights by Mohammad Sami Chowdhury.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  return <BlogListing />;
}
