
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { connectDB } from "../../lib/db";
import Post from "../../models/Post";
import {
    ArrowLeft,
    CalendarDays,
    Clock3,
    Tag,
    BookOpen,
} from "lucide-react";

const SITE_URL = "https://mohammadsami.vercel.app";

async function getPost(slug) {
    try {
        await connectDB();

        const post = await Post.findOne({
            slug,
            status: "published",
        }).lean();

        return post || null;
    } catch (error) {
        console.error("Blog details database error:", error);
        return null;
    }
}

export async function generateMetadata({ params }) {
    const post = await getPost(params.slug);

    if (!post) {
        return {
            title: "Blog Not Found",
        };
    }

    const title = post.seoTitle || post.title;
    const description =
        post.seoDescription || post.excerpt;
    const keywords = Array.isArray(post.seoKeywords) ? post.seoKeywords : [];

    return {
        title,
        description,
        keywords,
        alternates: {
            canonical: `/blog/${post.slug}`,
        },
        openGraph: {
            title,
            description,
            type: "article",
            url: `${SITE_URL}/blog/${post.slug}`,
            images: post.coverImage?.url
                ? [post.coverImage.url]
                : [],
            publishedTime: post.publishedAt
                ? new Date(post.publishedAt).toISOString()
                : undefined,
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: post.coverImage?.url
                ? [post.coverImage.url]
                : [],
        },
    };
}

function formatDate(date) {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
    });
}

// Render Tiptap JSON Content
function RenderContent({ node }) {
    if (!node) return null;

    if (Array.isArray(node)) {
        return node.map((child, index) => (
            <RenderContent key={index} node={child} />
        ));
    }

    const children = node.content || [];

    const renderChildren = () =>
        children.map((child, index) => (
            <RenderContent key={index} node={child} />
        ));

    let content = renderChildren();

    // Text Marks
    if (node.type === "text") {
        content = node.text || "";

        for (const mark of node.marks || []) {
            switch (mark.type) {
                case "bold":
                    content = <strong>{content}</strong>;
                    break;

                case "italic":
                    content = <em>{content}</em>;
                    break;

                case "underline":
                    content = <u>{content}</u>;
                    break;

                case "strike":
                    content = <s>{content}</s>;
                    break;

                case "code":
                    content = (
                        <code className="rounded bg-white/10 px-1.5 py-0.5 text-[var(--accent)]">
                            {content}
                        </code>
                    );
                    break;

                case "link": {
                    const href = mark.attrs?.href || "";

                    if (
                        href.startsWith("https://") ||
                        href.startsWith("http://") ||
                        href.startsWith("mailto:")
                    ) {
                        content = (
                            <a
                                href={href}
                                target={href.startsWith("http") ? "_blank" : undefined}
                                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                                className="text-[var(--accent)] underline underline-offset-4"
                            >
                                {content}
                            </a>
                        );
                    }

                    break;
                }

                default:
                    break;
            }
        }

        return content;
    }

    switch (node.type) {
        case "doc":
            return <div>{content}</div>;

        case "paragraph":
            return (
                <p className="mb-6 text-base leading-8 text-gray-300">
                    {content}
                </p>
            );

        case "heading": {
            const level = node.attrs?.level || 2;

            if (level === 1) {
                return (
                    <h2 className="mb-5 mt-10 text-3xl font-bold text-white">
                        {content}
                    </h2>
                );
            }

            if (level === 2) {
                return (
                    <h2 className="mb-5 mt-10 text-2xl font-bold text-white">
                        {content}
                    </h2>
                );
            }

            return (
                <h3 className="mb-4 mt-8 text-xl font-semibold text-white">
                    {content}
                </h3>
            );
        }

        case "bulletList":
            return (
                <ul className="mb-6 list-disc space-y-2 pl-7 text-gray-300">
                    {content}
                </ul>
            );

        case "orderedList":
            return (
                <ol className="mb-6 list-decimal space-y-2 pl-7 text-gray-300">
                    {content}
                </ol>
            );

        case "listItem":
            return <li className="pl-1">{content}</li>;

        case "blockquote":
            return (
                <blockquote className="my-8 border-l-4 border-[var(--accent)] bg-[#171717] px-6 py-5 text-gray-300">
                    {content}
                </blockquote>
            );

        case "codeBlock":
            return (
                <pre className="my-6 max-w-full overflow-x-auto rounded-xl border border-white/10 bg-[#171717] p-3 text-xs leading-6 text-[var(--accent)] sm:p-5 sm:text-sm sm:leading-7">
                    <code>{content}</code>
                </pre>
            );

        case "horizontalRule":
            return <hr className="my-10 border-white/10" />;

        case "image": {
            const src = node.attrs?.src;

            if (!src) return null;
            try {
                const imageUrl = new URL(src);
                if (imageUrl.protocol !== "https:" || imageUrl.hostname !== "res.cloudinary.com") return null;
            } catch {
                return null;
            }

            return (
                <figure className="my-8">

                    <Image
                        src={src}
                        alt={node.attrs?.alt || "Blog image"}
                        width={1200}
                        height={800}
                        sizes="(max-width: 768px) 100vw, 800px"
                        className="mx-auto max-h-[600px] w-full rounded-2xl object-contain"
                    />


                    {node.attrs?.title && (
                        <figcaption className="mt-3 text-center text-sm text-gray-500">
                            {node.attrs.title}
                        </figcaption>
                    )}
                </figure>
            );
        }

        case "hardBreak":
            return <br />;

        default:
            return content;
    }
}

export default async function BlogDetailsPage({ params }) {
    const post = await getPost(params.slug);

    if (!post) {
        notFound();
    }

    const structuredData = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.seoDescription || post.excerpt,
        keywords: Array.isArray(post.seoKeywords) ? post.seoKeywords.join(", ") : undefined,
        image: post.coverImage?.url || undefined,
        datePublished: post.publishedAt
            ? new Date(post.publishedAt).toISOString()
            : undefined,
        dateModified: post.updatedAt
            ? new Date(post.updatedAt).toISOString()
            : undefined,
        author: {
            "@type": "Person",
            name: "Author",
        },
        mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    };

    return (
        <main className="min-h-screen w-full overflow-x-clip bg-[#080D0B] px-4 pb-20 pt-24 text-white sm:px-6 sm:pt-28">
            <article className="mx-auto max-w-4xl">

                {/* Back Button */}
                <Link
                    href="/blog"
                    className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.025] px-4 py-2.5 text-sm text-white/60 transition hover:border-accent/35 hover:text-accent"
                >
                    <ArrowLeft size={17} />
                    Back to Blog
                </Link>

                {/* Article Header */}
                <header>
                    <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/[0.08] px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-accent">
                        <BookOpen size={15} />
                        {post.category}
                    </span>

                    <h1 className="mb-6 max-w-4xl break-words text-3xl font-bold leading-[1.12] tracking-tight sm:mb-7 sm:text-4xl lg:text-5xl">
                        {post.title}
                    </h1>

                    <p className="mb-7 max-w-3xl break-words text-sm leading-7 text-white/55 sm:mb-8 sm:text-lg sm:leading-8">
                        {post.excerpt}
                    </p>

                    <div className="mb-8 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-4 text-xs text-white/50 sm:px-5 sm:text-sm">
                        <span className="flex items-center gap-2">
                            <CalendarDays size={16} className="text-[var(--accent)]" />
                            {formatDate(post.publishedAt)}
                        </span>

                        <span className="flex items-center gap-2">
                            <Clock3 size={16} className="text-[var(--accent)]" />
                            {post.readingTime || 1} min read
                        </span>
                    </div>
                </header>

                {/* Cover Image */}
                {post.coverImage?.url && (
                    <div className="mb-10 w-full overflow-hidden rounded-3xl border border-accent/15 bg-white/[0.025] p-1.5 sm:mb-12">
                        <Image
                            src={post.coverImage.url}
                            alt={post.coverImage.alt || post.title}
                            width={1200}
                            height={675}
                            className="max-h-[550px] w-full object-cover"
                        />
                    </div>
                )}

                {/* Article Content */}
                <div className="blog-content mx-auto max-w-3xl text-white/75">
                    {post.content && (
                        <RenderContent node={post.content} />
                    )}
                </div>

                {/* Tags */}
                {post.tags?.length > 0 && (
                    <div className="mt-14 border-t border-accent/15 pt-8">
                        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
                            <Tag size={17} className="text-[var(--accent)]" />
                            Tags
                        </div>

                        <div className="flex flex-wrap gap-3">
                            {post.tags.map((tag, index) => (
                                <span
                                    key={`${tag}-${index}`}
                                    className="rounded-full border border-accent/15 bg-accent/[0.045] px-4 py-2 text-sm text-white/55 transition hover:border-accent/40 hover:text-accent"
                                >
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Back to Blog */}
                <div className="mt-14 border-t border-accent/15 pt-8">
                    <Link
                        href="/blog"
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-black transition hover:bg-[var(--accent-hover)]"
                    >
                        <ArrowLeft size={17} />
                        Explore More Articles
                    </Link>
                </div>

            </article>

            {/* Structured Data */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
                }}
            />
        </main>
    );
}
