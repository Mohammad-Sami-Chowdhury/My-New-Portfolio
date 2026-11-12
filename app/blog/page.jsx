import BlogListing from "./BlogListing";

export const metadata = {
  title: "Blog | My Portfolio",
  description:
    "Explore articles, tutorials, development tips, and insights.",
};

export const dynamic = "force-dynamic";

export default function BlogPage() {
  return <BlogListing />;
}