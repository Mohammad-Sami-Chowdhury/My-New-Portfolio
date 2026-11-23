"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Star } from "lucide-react";

const initialForm = { name: "", imageUrl: "", rating: 5, review: "" };

export default function ReviewsPage() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, rating: Number(form.rating) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not submit your review.");

      setMessage(data.message);
      setForm(initialForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass = "w-full rounded-xl border border-white/10 bg-[#111713] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-[var(--accent)]";

  return (
    <main className="min-h-screen px-4 py-12 text-white sm:px-6 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-[var(--accent)]">
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <div className="mb-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Your feedback matters</p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Leave a <span className="text-[var(--accent)]">Review</span></h1>
          <p className="mt-3 text-sm leading-7 text-zinc-400 sm:text-base">
            Share your experience. Your review will appear on the portfolio after admin approval.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-white/10 bg-[#111713] p-5 shadow-2xl shadow-black/20 sm:p-8">
          <div>
            <label htmlFor="review-name" className="mb-2 block text-sm font-medium text-zinc-300">Your name</label>
            <input id="review-name" name="name" value={form.name} onChange={updateField} required minLength={2} maxLength={60} placeholder="Enter your full name" className={inputClass} />
          </div>

          <div>
            <label htmlFor="review-image" className="mb-2 block text-sm font-medium text-zinc-300">Profile picture URL</label>
            <input id="review-image" name="imageUrl" type="url" value={form.imageUrl} onChange={updateField} required placeholder="https://example.com/your-photo.jpg" className={inputClass} />
            <p className="mt-2 text-xs text-zinc-500">Paste a direct link to your profile image.</p>
          </div>

          <div>
            <span className="mb-3 block text-sm font-medium text-zinc-300">Your rating</span>
            <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setForm((current) => ({ ...current, rating }))}
                  aria-label={`${rating} star${rating > 1 ? "s" : ""}`}
                  aria-pressed={Number(form.rating) === rating}
                  className={`rounded-lg p-2 transition ${Number(form.rating) >= rating ? "text-amber-400" : "text-zinc-600"} hover:scale-110`}
                >
                  <Star size={30} className={Number(form.rating) >= rating ? "fill-current" : ""} />
                </button>
              ))}
              <span className="ml-2 text-sm text-zinc-400">{form.rating} / 5</span>
            </div>
          </div>

          <div>
            <label htmlFor="review-text" className="mb-2 block text-sm font-medium text-zinc-300">Your review</label>
            <textarea id="review-text" name="review" value={form.review} onChange={updateField} required minLength={10} maxLength={1200} rows={6} placeholder="Tell us about your experience..." className={`${inputClass} resize-y`} />
            <p className="mt-2 text-right text-xs text-zinc-500">{form.review.length}/1200</p>
          </div>

          {error && <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
          {message && <div role="status" className="flex gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm leading-6 text-green-300"><CheckCircle2 className="mt-0.5 shrink-0" size={18} /><span>{message}</span></div>}

          <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 text-sm font-bold text-black transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? <><Loader2 size={18} className="animate-spin" /> Submitting...</> : "Submit Review"}
          </button>
          <p className="text-center text-xs leading-5 text-zinc-500">Reviews are checked by the site admin before they become public.</p>
        </form>
      </div>
    </main>
  );
}
