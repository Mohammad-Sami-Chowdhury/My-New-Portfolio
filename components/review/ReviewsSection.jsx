"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, BadgeCheck, MessageSquareQuote, Star } from "lucide-react";

function ReviewCard({ review }) {
  return (
    <article className="w-[min(82vw,340px)] shrink-0 border-l border-white/[0.12] pl-5 sm:w-[340px]">
      <div className="flex items-center gap-3">
        <Image src={review.imageUrl} alt={review.name} width={42} height={42} className="h-[42px] w-[42px] rounded-full border border-white/10 object-cover" loading="lazy" referrerPolicy="no-referrer" />
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-white">{review.name}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-white/35"><BadgeCheck size={12} className="text-accent" /> Approved reviewer</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-1" aria-label={review.rating + " out of 5 stars"}>
        {Array.from({ length: 5 }, (_, index) => <Star key={index} size={12} className={index < review.rating ? "fill-amber-400 text-amber-400" : "text-white/15"} />)}
      </div>
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-white/60">“{review.review}”</p>
    </article>
  );
}

function ReviewMarquee({ reviews, direction }) {
  if (!reviews.length) return null;
  const repeated = [...reviews, ...reviews];
  const animation = direction === "left" ? "review-marquee-left" : "review-marquee-right";

  return (
    <div className="review-marquee overflow-hidden" aria-label="Customer reviews">
      <div className={`review-marquee-track flex w-max gap-8 py-2 ${animation}`}>
        {repeated.map((review, index) => (
          <ReviewCard key={`${review._id || review.id || "review"}-${index}`} review={review} />
        ))}
      </div>
    </div>
  );
}

export default function ReviewsSection() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/reviews", { cache: "no-store", signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("Could not load reviews"); return response.json(); })
      .then((data) => { if (!controller.signal.aborted) setReviews(data.reviews || []); })
      .catch((error) => { if (error.name !== "AbortError") console.error("Reviews section:", error); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  if (!loading && reviews.length === 0) return null;

  const firstRow = reviews.filter((_, index) => index % 2 === 0);
  const secondRow = reviews.filter((_, index) => index % 2 === 1);
  const lowerRow = secondRow.length ? secondRow : firstRow;

  return (
    <section id="reviews" className="container mx-auto w-full overflow-hidden py-16 sm:py-20">
      <div className="mb-9 flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-3 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-accent"><MessageSquareQuote size={14} /> Feedback</p>
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">Words from others.</h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-white/45">A few notes from people who have shared their experience of working with me.</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/reviews" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-white/60 transition hover:text-accent">View all reviews <ArrowUpRight size={15} /></Link>
          <Link href="/reviews/submit" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-white/60 transition hover:text-accent">Share your feedback <ArrowUpRight size={15} /></Link>
        </div>
      </div>
      {loading ? (
        <div className="space-y-8">
          {[0, 1].map((row) => <div key={row} className="flex gap-8 overflow-hidden">{[0, 1, 2].map((item) => <div key={item} className="h-36 w-[min(82vw,340px)] shrink-0 animate-pulse border-l border-white/10 bg-white/[0.02]" />)}</div>)}
        </div>
      ) : (
        <div className="space-y-7">
          <ReviewMarquee reviews={firstRow} direction="left" />
          <ReviewMarquee reviews={lowerRow} direction="right" />
        </div>
      )}
    </section>
  );
}
