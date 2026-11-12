import BlogListing from "./BlogListing";

export const metadata = {
  title: "Blog | Mohammad Sami Chowdhury",
  description:
    "Explore articles, tutorials, development tips, and insights.",
};

export const dynamic = "force-dynamic";

export default function BlogPage() {
  return <BlogListing />;
}