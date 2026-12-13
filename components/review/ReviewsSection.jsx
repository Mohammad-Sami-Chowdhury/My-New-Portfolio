"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { BadgeCheck, MessageSquareQuote, Star } from "lucide-react";

function ReviewCard({ review }) {
  return (
    <article className="flex h-full flex-col border-t border-white/[0.1] pt-5">
      <div className="flex items-center gap-3">
        <Image src={review.imageUrl} alt={review.name} width={42} height={42} className="h-[42px] w-[42px] rounded-full border border-white/10 object-cover" loading="lazy" referrerPolicy="no-referrer" />
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-white">{review.name}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-white/35"><BadgeCheck size={12} className="text-accent" /> Approved reviewer</p>
        </div>
      </div>
      <div className="mt-5 flex items-center gap-1" aria-label={review.rating + " out of 5 stars"}>
        {Array.from({ length: 5 }, (_, index) => <Star key={index} size={13} className={index < review.rating ? "fill-amber-400 text-amber-400" : "text-white/15"} />)}
      </div>
      <p className="mt-3 flex-1 text-sm leading-7 text-white/60">“{review.review}”</p>
    </article>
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
  return (
    <section id="reviews" className="container mx-auto w-full py-16 sm:py-20">
      <div className="mb-9 flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-3 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-accent"><MessageSquareQuote size={14} /> Feedback</p>
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">Words from others.</h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-white/45">A few notes from people who have shared their experience of working with me.</p>
        </div>
        <Link href="/reviews" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-white/60 transition hover:text-accent">Share your feedback <span aria-hidden="true">↗</span></Link>
      </div>
      {loading ? <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((item) => <div key={item} className="h-48 animate-pulse border-t border-white/10 bg-white/[0.02]" />)}</div> : <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{reviews.slice(0, 6).map((review, index) => <ReviewCard key={review._id || review.id || index} review={review} />)}</div>}
    </section>
  );
}
