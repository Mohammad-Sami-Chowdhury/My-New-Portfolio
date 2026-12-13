"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, MessageSquareText, Star } from "lucide-react";

function ReviewEntry({ review }) {
  const date = review.createdAt ? new Date(review.createdAt) : null;
  const dateLabel = date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(date)
    : null;

  return (
    <article className="border-t border-white/[0.12] py-6 sm:py-7">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Image src={review.imageUrl} alt={review.name} width={48} height={48} className="h-12 w-12 shrink-0 rounded-full object-cover" loading="lazy" referrerPolicy="no-referrer" />
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-white">{review.name}</h2>
            {dateLabel && <p className="mt-1 text-xs text-white/40">{dateLabel}</p>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 pt-1" aria-label={`${review.rating} out of 5 stars`}>
          {Array.from({ length: 5 }, (_, index) => <Star key={index} size={12} className={index < review.rating ? "fill-amber-400 text-amber-400" : "text-white/15"} />)}
        </div>
      </div>
      <p className="mt-5 whitespace-pre-line text-[15px] leading-7 text-white/70">“{review.review}”</p>
    </article>
  );
}

export default function ReviewsArchivePage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReviews = useCallback(async (signal) => {
    setError("");
    try {
      const response = await fetch("/api/reviews", { cache: "no-store", signal });
      if (!response.ok) throw new Error("Reviews are unavailable right now.");
      const data = await response.json();
      if (!signal?.aborted) setReviews(Array.isArray(data.reviews) ? data.reviews : []);
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message || "Could not load reviews.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadReviews(controller.signal);
    return () => controller.abort();
  }, [loadReviews]);

  return (
    <main className="min-h-screen px-4 pb-20 pt-10 text-white sm:px-6 sm:pt-16">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/45 transition hover:text-[var(--accent)]"><ArrowLeft size={16} /> Back to portfolio</Link>
        <header className="mt-14 border-b border-white/[0.12] pb-8 sm:mt-20 sm:pb-10">
          <p className="mb-4 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--accent)]"><MessageSquareText size={14} /> Kind words</p>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-4xl font-semibold tracking-[-0.055em] text-white sm:text-6xl">What people say<span className="text-[var(--accent)]">.</span></h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-white/50 sm:text-base">A collection of feedback from people I’ve had the chance to work and collaborate with.</p>
            </div>
            <Link href="/reviews/submit" className="inline-flex w-fit shrink-0 items-center gap-2 border-b border-[var(--accent)] pb-2 text-sm font-medium text-white transition hover:text-[var(--accent)]">Leave a review <ArrowUpRight size={16} /></Link>
          </div>
          <p className="mt-8 text-xs tabular-nums text-white/35">{loading ? "Loading feedback" : `${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}`}</p>
        </header>
        {loading ? (
          <div className="grid gap-x-12 md:grid-cols-2">{[0, 1, 2, 3, 4, 5].map((item) => <div key={item} className="border-t border-white/10 py-7"><div className="h-12 w-12 animate-pulse rounded-full bg-white/[0.06]" /><div className="mt-5 h-4 w-3/4 animate-pulse bg-white/[0.06]" /><div className="mt-3 h-4 w-full animate-pulse bg-white/[0.04]" /><div className="mt-2 h-4 w-5/6 animate-pulse bg-white/[0.04]" /></div>)}</div>
        ) : error ? (
          <div className="py-16"><p className="text-sm text-white/60">{error}</p><button type="button" onClick={() => { setLoading(true); loadReviews(); }} className="mt-4 border-b border-[var(--accent)] pb-1 text-sm text-[var(--accent)]">Try again</button></div>
        ) : reviews.length === 0 ? (
          <div className="py-20"><p className="text-lg text-white/75">No public reviews yet.</p><p className="mt-2 text-sm text-white/40">When a review is approved, it’ll appear here.</p></div>
        ) : (
          <div className="grid gap-x-12 md:grid-cols-2">{reviews.map((review, index) => <ReviewEntry key={review._id || review.id || index} review={review} />)}</div>
        )}
        <footer className="mt-10 border-t border-white/[0.12] pt-6 text-xs text-white/35">Reviews are published after they’ve been checked.</footer>
      </div>
    </main>
  );
}
