"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  Check,
  Eye,
  ImagePlus,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

const EMPTY_FORM = {
  imageUrl: "",
  publicId: "",
  startAt: "",
  endAt: "",
  enabled: true,
};

const STATUS_STYLES = {
  active: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
  scheduled: "border-amber-500/25 bg-amber-500/10 text-amber-400",
  expired: "border-white/10 bg-white/5 text-[var(--muted)]",
  disabled: "border-rose-500/25 bg-rose-500/10 text-rose-400",
};

function toDhakaInput(value) {
  if (!value) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(value));
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return values.year + "-" + values.month + "-" + values.day + "T" + values.hour + ":" + values.minute;
}

function fromDhakaInput(value) {
  if (!value) return "";
  return new Date(value + ":00+06:00").toISOString();
}

function formatDate(value) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(value)) + " (BDT)";
}

function StatusBadge({ status }) {
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <span className={"inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold " + STATUS_STYLES[status]}>
      {label}
    </span>
  );
}

function StatCard({ label, value, tone }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="text-xs text-[var(--muted)]">{label}</p>
      <p className={"mt-2 text-2xl font-semibold " + (tone || "text-[var(--foreground)]")}>{value}</p>
    </div>
  );
}

function ImagePreview({ imageUrl, onClose }) {
  if (!imageUrl) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-[#101713] p-2">
        <button type="button" onClick={onClose} aria-label="Close preview" className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/70 text-white hover:bg-black">
          <X size={19} />
        </button>
        <img src={imageUrl} alt="Advertisement preview" className="max-h-[82vh] w-full rounded-xl object-contain" />
      </div>
    </div>
  );
}

export default function AdvertisementsPage() {
  const [advertisements, setAdvertisements] = useState([]);
  const [summary, setSummary] = useState({ total: 0, active: 0, scheduled: 0, expired: 0, disabled: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [previewImage, setPreviewImage] = useState("");

  const fetchAdvertisements = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/advertisements", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to load advertisements.");
      setAdvertisements(result.advertisements || []);
      setSummary(result.summary || EMPTY_FORM);
    } catch (loadError) {
      setError(loadError.message || "Unable to load advertisements.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdvertisements();
  }, [fetchAdvertisements]);

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const activePreview = imagePreview || form.imageUrl;
  const sortedAdvertisements = useMemo(
    () => [...advertisements].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [advertisements]
  );

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId("");
    setImageFile(null);
    setImagePreview("");
    setFormOpen(false);
  }

  function openCreate() {
    setError("");
    setNotice("");
    setEditingId("");
    setForm(EMPTY_FORM);
    setImageFile(null);
    setImagePreview("");
    setFormOpen(true);
  }

  function openEdit(ad) {
    setError("");
    setNotice("");
    setEditingId(ad._id);
    setForm({
      imageUrl: ad.imageUrl,
      publicId: ad.publicId,
      startAt: toDhakaInput(ad.startAt),
      endAt: toDhakaInput(ad.endAt),
      enabled: ad.enabled,
    });
    setImageFile(null);
    setImagePreview("");
    setFormOpen(true);
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      return;
    }
    if (imagePreview.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError("");
  }

  async function uploadImage(file) {
    const signatureResponse = await fetch("/api/admin/advertisements/upload-signature", { method: "POST" });
    const signature = await signatureResponse.json();
    if (!signatureResponse.ok) throw new Error(signature.message || "Image authorization failed.");

    const body = new FormData();
    body.append("file", file);
    body.append("api_key", signature.apiKey);
    body.append("timestamp", String(signature.timestamp));
    body.append("folder", signature.folder);
    body.append("allowed_formats", signature.allowed_formats);
    body.append("signature", signature.signature);

    const uploadResponse = await fetch("https://api.cloudinary.com/v1_1/" + signature.cloudName + "/image/upload", {
      method: "POST",
      body,
    });
    const uploaded = await uploadResponse.json();
    if (!uploadResponse.ok) throw new Error(uploaded.error?.message || "Image upload failed.");

    return { imageUrl: uploaded.secure_url, publicId: uploaded.public_id };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!form.imageUrl && !imageFile) {
      setError("Please upload an advertisement image.");
      return;
    }
    if (!form.startAt || !form.endAt) {
      setError("Please select both start and end date and time.");
      return;
    }

    const startAt = fromDhakaInput(form.startAt);
    const endAt = fromDhakaInput(form.endAt);
    if (new Date(endAt) <= new Date(startAt)) {
      setError("End date and time must be after the start date and time.");
      return;
    }

    setSaving(true);
    try {
      let image = { imageUrl: form.imageUrl, publicId: form.publicId };
      if (imageFile) {
        setUploading(true);
        image = await uploadImage(imageFile);
        setUploading(false);
      }

      const payload = {
        ...image,
        startAt,
        endAt,
        enabled: form.enabled,
      };
      const response = await fetch(
        editingId ? "/api/admin/advertisements/" + editingId : "/api/admin/advertisements",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to save advertisement.");

      resetForm();
      setNotice(result.message || "Advertisement saved.");
      await fetchAdvertisements();
    } catch (saveError) {
      setError(saveError.message || "Unable to save advertisement.");
    } finally {
      setSaving(false);
      setUploading(false);
    }
  }

  async function toggleAdvertisement(ad) {
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/advertisements/" + ad._id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: ad.imageUrl,
          publicId: ad.publicId,
          startAt: ad.startAt,
          endAt: ad.endAt,
          enabled: !ad.enabled,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to update advertisement.");
      setNotice(ad.enabled ? "Advertisement disabled." : "Advertisement enabled.");
      await fetchAdvertisements();
    } catch (toggleError) {
      setError(toggleError.message || "Unable to update advertisement.");
    }
  }

  async function deleteAdvertisement(ad) {
    if (!window.confirm("Delete this advertisement permanently? Its Cloudinary image will also be removed.")) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/advertisements/" + ad._id, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Unable to delete advertisement.");
      setNotice("Advertisement deleted.");
      await fetchAdvertisements();
    } catch (deleteError) {
      setError(deleteError.message || "Unable to delete advertisement.");
    }
  }

  return (
    <main className="min-h-screen bg-[var(--page-bg)] px-4 py-6 text-[var(--foreground)] sm:px-6 sm:py-8 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-7">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[var(--muted)]">
              <CalendarClock size={14} className="text-[var(--accent)]" />
              Campaign management
            </div>
            <h1 className="text-2xl font-bold sm:text-3xl">
              Advertisements <span className="text-[var(--accent)]">Manager</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
              Upload image campaigns, schedule their visibility, and manage every announcement from one place.
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={fetchAdvertisements} disabled={loading} className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] px-3 text-sm hover:border-[var(--accent)] disabled:opacity-50">
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button type="button" onClick={openCreate} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-[#07110c] transition hover:brightness-110">
              <Plus size={16} /> New ad
            </button>
          </div>
        </header>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard label="Total ads" value={summary.total} />
          <StatCard label="Active" value={summary.active} tone="text-emerald-400" />
          <StatCard label="Scheduled" value={summary.scheduled} tone="text-amber-400" />
          <StatCard label="Expired" value={summary.expired} />
          <StatCard label="Disabled" value={summary.disabled} tone="text-rose-400" />
        </section>

        {error && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            <span>{error}</span>
            <button type="button" onClick={() => setError("")} aria-label="Dismiss error"><X size={16} /></button>
          </div>
        )}
        {notice && (
          <div role="status" className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice("")} aria-label="Dismiss message"><X size={16} /></button>
          </div>
        )}

        {formOpen && (
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_12px_35px_rgba(0,0,0,0.12)] sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{editingId ? "Edit advertisement" : "Create advertisement"}</h2>
                <p className="mt-1 text-xs text-[var(--muted)]">All scheduled times use Bangladesh Standard Time (UTC+06:00).</p>
              </div>
              <button type="button" onClick={resetForm} aria-label="Close form" className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--border)] hover:border-[var(--accent)]"><X size={17} /></button>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium">Advertisement image</label>
                  <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-black/5 p-5 text-center transition hover:border-[var(--accent)]">
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={handleImageChange} className="sr-only" />
                    <UploadCloud size={25} className="mb-2 text-[var(--accent)]" />
                    <span className="text-sm font-medium">{imageFile ? imageFile.name : "Choose an image to upload"}</span>
                    <span className="mt-1 text-xs text-[var(--muted)]">JPG, PNG, WebP or AVIF · Maximum 5 MB</span>
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ad-start" className="mb-2 block text-sm font-medium">Starting date &amp; time</label>
                    <input id="ad-start" type="datetime-local" required value={form.startAt} onChange={(event) => setForm((current) => ({ ...current, startAt: event.target.value }))} className="h-11 w-full rounded-xl border border-[var(--border)] bg-transparent px-3 text-sm outline-none focus:border-[var(--accent)]" />
                  </div>
                  <div>
                    <label htmlFor="ad-end" className="mb-2 block text-sm font-medium">Ending date &amp; time</label>
                    <input id="ad-end" type="datetime-local" required value={form.endAt} onChange={(event) => setForm((current) => ({ ...current, endAt: event.target.value }))} className="h-11 w-full rounded-xl border border-[var(--border)] bg-transparent px-3 text-sm outline-none focus:border-[var(--accent)]" />
                  </div>
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[var(--border)] p-4">
                  <span>
                    <span className="block text-sm font-medium">Enable advertisement</span>
                    <span className="mt-1 block text-xs text-[var(--muted)]">When disabled, this ad will not appear even during its scheduled period.</span>
                  </span>
                  <input type="checkbox" checked={form.enabled} onChange={(event) => setForm((current) => ({ ...current, enabled: event.target.checked }))} className="h-5 w-5 accent-[var(--accent)]" />
                </label>

                <div className="flex flex-wrap gap-2">
                  <button type="submit" disabled={saving || uploading} className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--accent)] px-5 text-sm font-semibold text-[#07110c] disabled:cursor-not-allowed disabled:opacity-60">
                    {saving ? <LoaderCircle size={16} className="animate-spin" /> : <Check size={16} />}
                    {uploading ? "Uploading image..." : saving ? "Saving..." : editingId ? "Save changes" : "Create advertisement"}
                  </button>
                  <button type="button" disabled={!activePreview} onClick={() => setPreviewImage(activePreview)} className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border)] px-4 text-sm hover:border-[var(--accent)] disabled:opacity-40">
                    <Eye size={16} /> Preview
                  </button>
                  <button type="button" onClick={resetForm} className="h-11 rounded-xl px-4 text-sm text-[var(--muted)] hover:text-[var(--foreground)]">Cancel</button>
                </div>
              </div>

              <aside className="space-y-3">
                <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-black/10">
                  {activePreview ? (
                    <img src={activePreview} alt="Selected advertisement" className="aspect-[4/3] w-full object-contain" />
                  ) : (
                    <div className="flex aspect-[4/3] flex-col items-center justify-center text-[var(--muted)]">
                      <ImagePlus size={28} />
                      <span className="mt-2 text-xs">Image preview</span>
                    </div>
                  )}
                </div>
                <p className="text-xs leading-5 text-[var(--muted)]">
                  The uploaded image is shown as-is in the visitor popup. Use an image with its text and design already included.
                </p>
              </aside>
            </form>
          </section>
        )}

        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-4 sm:px-5">
            <div>
              <h2 className="font-semibold">All advertisements</h2>
              <p className="mt-1 text-xs text-[var(--muted)]">Statuses update automatically based on the current time.</p>
            </div>
            <span className="text-xs text-[var(--muted)]">{advertisements.length} campaign{advertisements.length === 1 ? "" : "s"}</span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-sm text-[var(--muted)]"><LoaderCircle size={17} className="animate-spin" /> Loading advertisements...</div>
          ) : sortedAdvertisements.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
              <ImagePlus size={30} className="text-[var(--muted)]" />
              <h3 className="mt-3 font-semibold">No advertisements yet</h3>
              <p className="mt-1 max-w-sm text-sm text-[var(--muted)]">Create your first campaign and set the exact time it should appear on your website.</p>
              <button type="button" onClick={openCreate} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[#07110c]"><Plus size={15} /> Create first ad</button>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {sortedAdvertisements.map((ad) => (
                <article key={ad._id} className="grid gap-4 p-4 sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:items-center sm:p-5">
                  <button type="button" onClick={() => setPreviewImage(ad.imageUrl)} className="group relative overflow-hidden rounded-xl border border-[var(--border)] bg-black/10">
                    <img src={ad.imageUrl} alt="Advertisement thumbnail" className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105" />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100"><Eye size={19} className="text-white" /></span>
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-semibold">Advertisement · {ad._id.slice(-6).toUpperCase()}</h3>
                      <StatusBadge status={ad.status} />
                    </div>
                    <p className="mt-2 text-xs text-[var(--muted)]">Starts: {formatDate(ad.startAt)}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">Ends: {formatDate(ad.endAt)}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <button type="button" onClick={() => setPreviewImage(ad.imageUrl)} title="Preview" aria-label="Preview advertisement" className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--border)] hover:border-[var(--accent)] hover:text-[var(--accent)]"><Eye size={16} /></button>
                    <button type="button" onClick={() => openEdit(ad)} title="Edit" aria-label="Edit advertisement" className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--border)] hover:border-[var(--accent)] hover:text-[var(--accent)]"><Pencil size={16} /></button>
                    <button type="button" onClick={() => toggleAdvertisement(ad)} className={"h-9 rounded-lg border px-3 text-xs font-medium transition " + (ad.enabled ? "border-amber-500/25 text-amber-400 hover:bg-amber-500/10" : "border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/10")}>
                      {ad.enabled ? "Disable" : "Enable"}
                    </button>
                    <button type="button" onClick={() => deleteAdvertisement(ad)} title="Delete" aria-label="Delete advertisement" className="grid h-9 w-9 place-items-center rounded-lg border border-rose-500/20 text-rose-400 hover:bg-rose-500/10"><Trash2 size={16} /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <p className="flex items-center justify-center gap-2 text-center text-[11px] text-[var(--muted)]">
          <CalendarClock size={13} /> All schedules are interpreted in Asia/Dhaka (UTC+06:00).
        </p>
      </div>

      {previewImage && <ImagePreview imageUrl={previewImage} onClose={() => setPreviewImage("")} />}
    </main>
  );
}
