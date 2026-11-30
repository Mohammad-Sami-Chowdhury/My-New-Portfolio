"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ResponsiveGlass as Glass } from "@/components/ResponsiveGlisse";
import { BadgeCheck, MessageSquareQuote, Star } from "lucide-react";

function ReviewCard({ review }) {
  return (
    <Glass role="article" className="review-marquee-card" style={{ borderRadius: 16 }}>
      <div className="flex items-center gap-3">
        <div className="relative h-12 w-12 shrink-0">
          <Image
            src={review.imageUrl}
            alt={review.name}
            width={48}
            height={48}
            className="h-12 w-12 rounded-full border border-white/10 object-cover"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          <span
            className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#171717] bg-green-500 text-white shadow-lg"
            title="Admin approved review"
          >
            <BadgeCheck size={13} strokeWidth={3} />
          </span>
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-white">
            {review.name}
          </h3>
          <p className="text-xs text-zinc-500">Approved reviewer</p>
        </div>
      </div>
      <div
        className="mt-4 flex items-center gap-1"
        aria-label={`${review.rating} out of 5 stars`}
      >
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            size={15}
            className={
              index < review.rating
                ? "fill-amber-400 text-amber-400"
                : "text-zinc-700"
            }
          />
        ))}
      </div>
      <p className="mt-3 whitespace-normal break-words text-sm leading-7 text-zinc-300">
        “{review.review}”
      </p>
    </Glass>
  );
}

function MarqueeRow({ reviews, reverse = false }) {
  return (
    <div className="review-marquee-mask">
      <div
        className={`review-marquee-track ${reverse ? "review-marquee-reverse" : ""}`}
      >
        {[0, 1].map((copy) => (
          <div
            className="review-marquee-group"
            key={copy}
            aria-hidden={copy === 1}
          >
            {reviews.map((review, index) => (
              <ReviewCard
                key={`${review._id || review.id}-${index}`}
                review={review}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function ReviewSkeletonCard() {
  return (
    <Glass className="review-marquee-card animate-pulse" aria-hidden="true" style={{ borderRadius: 16 }}>
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 shrink-0 rounded-full bg-white/10" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-28 rounded bg-white/10" />
          <div className="h-2.5 w-20 rounded bg-white/5" />
        </div>
      </div>
      <div className="mt-4 flex gap-1">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="h-3.5 w-3.5 rounded-sm bg-amber-400/15" />
        ))}
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-2.5 w-full rounded bg-white/10" />
        <div className="h-2.5 w-11/12 rounded bg-white/10" />
        <div className="h-2.5 w-2/3 rounded bg-white/10" />
      </div>
    </Glass>
  );
}

function SkeletonMarqueeRow({ reverse = false }) {
  return (
    <div className="review-marquee-mask" aria-hidden="true">
      <div
        className={`review-marquee-track ${reverse ? "review-marquee-reverse" : ""}`}
      >
        {[0, 1].map((copy) => (
          <div className="review-marquee-group" key={copy}>
            {Array.from({ length: 4 }, (_, index) => (
              <ReviewSkeletonCard key={index} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ReviewsSection() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/reviews", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load reviews");
        return response.json();
      })
      .then((data) => {
        if (active) setReviews(data.reviews || []);
      })
      .catch((error) => console.error("Reviews section:", error))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!loading && reviews.length === 0) return null;
  const firstRow = reviews.filter((_, index) => index % 2 === 0);
  const secondRow = reviews.filter((_, index) => index % 2 === 1);
  return (
    <section id="reviews" className="w-full overflow-hidden py-16 sm:py-20">
      <div className="container mx-auto">
        <div className="mb-9 flex flex-col items-center text-center">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--accent)] bg-accent/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            <MessageSquareQuote size={14} /> Testimonials
          </span>
          <h2 className="h2 text-center">
            What People <span className="text-[var(--accent)]">Say</span>
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
            A few words from people who have experienced my work and
            collaboration.
          </p>
        </div>
      </div>
      <div className="space-y-4">
        {loading ? (
          <>
            <SkeletonMarqueeRow />
            <SkeletonMarqueeRow reverse />
          </>
        ) : (
          <>
            <MarqueeRow reviews={firstRow} />
            <MarqueeRow reviews={secondRow.length ? secondRow : firstRow} reverse />
          </>
        )}
      </div>
      <div className="container mx-auto mt-9 flex justify-center">
        <Glass interactive className="sami-cta-glass inline-flex rounded-full" style={{
            borderRadius: 999,
            "--lg-glass": "rgba(8, 13, 11, 0.38)",
            "--lg-glass-depth": 0.55,
            "--lg-glass-bend": 1.7,
            "--lg-glass-dispersion": 1.25,
            "--lg-glass-zoom": 1.18,
            "--lg-blur": "0px",
            "--lg-filter": "saturate(1.2)",
            "--lg-rim-shine": 0.85,
          }}>
          <Link
            href="/reviews"
            className="inline-flex items-center justify-center rounded-full border border-white/20 bg-transparent px-6 py-3 text-sm font-semibold text-white transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Share Your Review
          </Link>
        </Glass>
      </div>
    </section>
  );
}
