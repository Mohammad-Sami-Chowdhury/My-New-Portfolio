"use client";

import { useState } from "react";
import { ArrowRightLeft, Loader2, PenLine, Sparkles } from "lucide-react";

const modes = [
  { value: "generate", label: "Create draft", icon: Sparkles },
  { value: "improve", label: "Improve", icon: PenLine },
  { value: "translate", label: "Translate", icon: ArrowRightLeft },
];

export default function ReviewAIAssistant({ value, onChange, endpoint }) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [mode, setMode] = useState("generate");
  const [language, setLanguage] = useState("English");
  const [tone, setTone] = useState("professional");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleGenerate() {
    const source = mode === "generate" ? notes : value;
    if (!source?.trim()) {
      setError(mode === "generate" ? "First describe your experience in a few words." : "Write a review first, then use Improve or Translate.");
      setSuccess("");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: source, action: mode, language, tone }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not prepare your review.");

      onChange(data.review);
      setSuccess("Draft added to your review. You can edit it before submitting.");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-xl border border-violet-400/20 bg-violet-500/[0.045]">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-violet-500/[0.06]"
      >
        <span className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-400/10 text-violet-300"><Sparkles size={18} /></span>
          <span>
            <span className="block text-sm font-semibold text-white">Help me write with AI</span>
            <span className="mt-0.5 block text-xs text-zinc-400">Turn your own experience into a clear review</span>
          </span>
        </span>
        <span className="text-xs font-medium text-violet-300">{open ? "Close" : "Open"}</span>
      </button>

      {open && (
        <div className="space-y-4 border-t border-violet-400/10 p-4">
          <div className="grid grid-cols-3 gap-2">
            {modes.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => { setMode(item.value); setError(""); setSuccess(""); }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-medium transition ${mode === item.value ? "border-violet-400/50 bg-violet-400/10 text-violet-200" : "border-white/10 text-zinc-400 hover:border-white/20 hover:text-white"}`}
                >
                  <Icon size={14} />{item.label}
                </button>
              );
            })}
          </div>

          {mode === "generate" && (
            <label className="block space-y-2 text-sm text-zinc-300">
              Describe your experience in a few words
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={3}
                maxLength={1200}
                placeholder="Example: Sami built my website. The design was good and he listened to my feedback."
                className="w-full resize-y rounded-lg border border-white/10 bg-[#0b100d] px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/50"
              />
              <span className="block text-right text-[11px] text-zinc-500">{notes.length}/1200</span>
            </label>
          )}

          {mode !== "generate" && (
            <p className="rounded-lg border border-white/10 bg-black/10 px-3 py-2.5 text-xs leading-5 text-zinc-400">
              {mode === "improve" ? "AI will improve the review currently written in the review box." : "AI will translate the current review while preserving its meaning."}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs text-zinc-400">
              Output language
              <select value={language} onChange={(event) => setLanguage(event.target.value)} className="w-full rounded-lg border border-white/10 bg-[#0b100d] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-400/50">
                <option value="English">English</option>
                <option value="Bengali">বাংলা</option>
              </select>
            </label>
            <label className="space-y-1.5 text-xs text-zinc-400">
              Writing tone
              <select value={tone} onChange={(event) => setTone(event.target.value)} className="w-full rounded-lg border border-white/10 bg-[#0b100d] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-400/50">
                <option value="professional">Professional</option>
                <option value="friendly">Friendly</option>
                <option value="simple">Simple</option>
              </select>
            </label>
          </div>

          {error && <p role="alert" className="text-xs leading-5 text-red-300">{error}</p>}
          {success && <p role="status" className="text-xs leading-5 text-emerald-300">{success}</p>}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-violet-400 px-4 py-2.5 text-sm font-semibold text-[#100c18] transition hover:bg-violet-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <><Loader2 size={16} className="animate-spin" /> Preparing draft...</> : <><Sparkles size={16} /> {mode === "generate" ? "Generate review" : mode === "improve" ? "Improve review" : "Translate review"}</>}
          </button>
          <p className="text-[11px] leading-5 text-zinc-500">AI can make mistakes. Check the draft and make sure it accurately describes your real experience before submitting.</p>
        </div>
      )}
    </section>
  );
}
