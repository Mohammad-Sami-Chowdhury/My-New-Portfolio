"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  BadgeCheck,
  Check,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import ReviewImageField from "../../../../components/review/ReviewImageField";

const emptyForm = {
  name: "",
  imageUrl: "",
  rating: 5,
  review: "",
  status: "approved",
  sendNotification: false,
};

export default function ReviewsClient() {
  const router = useRouter();
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [notifyOnApprove, setNotifyOnApprove] = useState({});

  const loadReviews = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/reviews", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) router.replace("/admin/login");
        throw new Error(data.message || "Could not load reviews");
      }
      setReviews(data.reviews || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/admin/reviews", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          if (response.status === 401) router.replace("/admin/login");
          throw new Error(data.message || "Could not load reviews");
        }
        return data.reviews || [];
      })
      .then((items) => {
        if (!cancelled) setReviews(items);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  const counts = useMemo(
    () => ({
      all: reviews.length,
      pending: reviews.filter((item) => item.status === "pending").length,
      approved: reviews.filter((item) => item.status === "approved").length,
      rejected: reviews.filter((item) => item.status === "rejected").length,
    }),
    [reviews],
  );

  const filtered = reviews.filter((item) =>
    [item.name, item.review, item.status].some((value) =>
      value?.toLowerCase().includes(search.toLowerCase()),
    ),
  );

  function startEdit(item) {
    setEditingId(item._id);
    setForm({
      name: item.name,
      imageUrl: item.imageUrl,
      rating: item.rating,
      review: item.review,
      status: item.status,
      sendNotification: false,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId("");
    setShowForm(false);
  }

  async function saveReview(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch(
        editingId ? `/api/admin/reviews/${editingId}` : "/api/admin/reviews",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, rating: Number(form.rating) }),
        },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Could not save review");
      resetForm();
      await loadReviews();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id, status, sendNotification = false) {
    try {
      const response = await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, sendNotification }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Could not update review");
      setReviews((current) =>
        current.map((item) => (item._id === id ? data.review : item)),
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteReview(id) {
    if (!window.confirm("Delete this review permanently?")) return;
    try {
      const response = await fetch(`/api/admin/reviews/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.message || "Could not delete review");
      setReviews((current) => current.filter((item) => item._id !== id));
      if (editingId === id) resetForm();
    } catch (err) {
      setError(err.message);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-zinc-800 bg-[#111713] px-4 py-3 text-sm text-white outline-none focus:border-[var(--accent)]";

  return (
    <main className="min-h-screen bg-[#080D0B] px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-[var(--accent)]">
              CONTENT MANAGEMENT
            </p>
            <h1 className="text-3xl font-bold">
              Reviews <span className="text-[var(--accent)]">Management</span>
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Review submissions, approve testimonials, and manage your own
              reviews.
            </p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-black hover:bg-[var(--accent-hover)]"
          >
            <Plus size={18} /> Add Review
          </button>
        </div>

        <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Object.entries(counts).map(([label, value]) => (
            <div
              key={label}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4"
            >
              <p className="text-xs capitalize text-zinc-400">
                {label} reviews
              </p>
              <p className="mt-2 text-3xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        {showForm && (
          <form
            onSubmit={saveReview}
            className="mb-8 space-y-5 rounded-2xl border border-accent/20 bg-zinc-900/70 p-5 sm:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">
                {editingId ? "Edit Review" : "Add Review Manually"}
              </h2>
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white"
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm text-zinc-300">
                Reviewer name
                <input
                  required
                  minLength={2}
                  maxLength={60}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={inputClass}
                  placeholder="Client name"
                />
              </label>
              <ReviewImageField
                value={form.imageUrl}
                onChange={(imageUrl) =>
                  setForm((current) => ({ ...current, imageUrl }))
                }
                uploadEndpoint="/api/admin/reviews/uploads/signature"
              />
              <div className="space-y-2 text-sm text-zinc-300">
                <span className="block">Star rating</span>
                <div
                  className="flex items-center gap-1"
                  role="radiogroup"
                  aria-label="Star rating"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={Number(form.rating) === n}
                      aria-label={`${n} star${n > 1 ? "s" : ""}`}
                      onClick={() =>
                        setForm((current) => ({ ...current, rating: n }))
                      }
                      className="rounded-md p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                    >
                      <Star
                        size={28}
                        strokeWidth={1.8}
                        className={
                          n <= Number(form.rating)
                            ? "fill-amber-400 text-amber-400"
                            : "text-zinc-600 hover:text-amber-300"
                        }
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs text-zinc-400">
                    {form.rating}/5
                  </span>
                </div>
              </div>
              <label className="space-y-2 text-sm text-zinc-300">
                Review status
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className={inputClass}
                >
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="rejected">Rejected</option>
                </select>
              </label>
            </div>
            <label className="block space-y-2 text-sm text-zinc-300">
              Review
              <textarea
                required
                minLength={10}
                maxLength={1200}
                rows={4}
                value={form.review}
                onChange={(e) => setForm({ ...form, review: e.target.value })}
                className={inputClass}
                placeholder="Write the review..."
              />
            </label>
            {!editingId && form.status === "approved" && (
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--accent)]/20 bg-[var(--accent)]/[0.04] p-4 text-sm text-zinc-200">
                <input
                  type="checkbox"
                  checked={form.sendNotification}
                  onChange={(e) => setForm((current) => ({ ...current, sendNotification: e.target.checked }))}
                  className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                />
                <span>
                  <span className="block font-medium">Send push notification to subscribers</span>
                  <span className="mt-1 block text-xs leading-5 text-zinc-400">Send a notification when this review is added. Leave unchecked to add silently.</span>
                </span>
              </label>
            )}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-black disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Check size={17} />
                )}
                {editingId ? "Save Changes" : "Add Review"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-zinc-700 px-5 py-3 text-sm text-zinc-300 hover:bg-white/5"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by reviewer, review or status..."
              className={`${inputClass} pl-11`}
            />
          </div>
          <button
            onClick={() => {
              setLoading(true);
              setError("");
              loadReviews();
            }}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-800 px-5 py-3 text-sm hover:bg-zinc-900 disabled:opacity-50"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50">
          {loading ? (
            <div className="flex min-h-48 items-center justify-center gap-3 text-zinc-400">
              <Loader2 className="animate-spin" /> Loading reviews...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-sm text-zinc-500">
              No reviews found.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800">
              {filtered.map((item) => (
                <article
                  key={item._id}
                  className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex min-w-0 gap-4">
                    <div className="relative h-12 w-12 shrink-0">
                      <Image
                        src={item.imageUrl}
                        alt={item.name || "Profile picture"}
                        width={48}
                        height={48}
                        className="h-12 w-12 rounded-full object-cover"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                      {item.status === "approved" && (
                        <span className="absolute -bottom-1 -right-1 rounded-full border-2 border-zinc-900 bg-green-500 p-0.5 text-white">
                          <BadgeCheck size={13} />
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{item.name}</h3>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${item.status === "approved" ? "bg-green-500/10 text-green-400" : item.status === "pending" ? "bg-amber-500/10 text-amber-300" : "bg-red-500/10 text-red-300"}`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <div className="my-2 flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            size={13}
                            className={
                              n <= item.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-zinc-700"
                            }
                          />
                        ))}
                      </div>
                      <p className="max-w-3xl whitespace-pre-wrap break-words text-sm leading-6 text-zinc-400">
                        {item.review}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2 lg:justify-end">
                    {item.status !== "approved" && (
                      <div className="inline-flex items-center gap-2 rounded-lg border border-green-500/20 px-2 py-1.5">
                        <label className="flex cursor-pointer items-center gap-1.5 text-xs text-zinc-300" title="Send push notification when approving">
                          <input
                            type="checkbox"
                            checked={Boolean(notifyOnApprove[item._id])}
                            onChange={(e) => setNotifyOnApprove((current) => ({ ...current, [item._id]: e.target.checked }))}
                            className="h-3.5 w-3.5 accent-green-500"
                          />
                          <span>Notify</span>
                        </label>
                        <button
                          onClick={() => updateStatus(item._id, "approved", Boolean(notifyOnApprove[item._id]))}
                          title="Approve review"
                          className="inline-flex items-center gap-1.5 rounded-md bg-green-500/10 px-2 py-1 text-xs font-semibold text-green-400 hover:bg-green-500/20"
                        >
                          <Check size={15} /> Approve
                        </button>
                      </div>
                    )}
                    {item.status !== "rejected" && (
                      <button
                        onClick={() => updateStatus(item._id, "rejected")}
                        title="Reject review"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/20 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/10"
                      >
                        <X size={15} /> Reject
                      </button>
                    )}
                    <button
                      onClick={() => startEdit(item)}
                      className="rounded-lg border border-zinc-700 px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/5"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteReview(item._id)}
                      title="Delete review"
                      className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
