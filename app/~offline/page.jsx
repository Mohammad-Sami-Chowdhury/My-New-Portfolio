"use client";

import { RefreshCw, WifiOff } from "lucide-react";

export default function OfflinePage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090b] px-6 text-white">
      <section className="w-full max-w-md text-center">
        <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-3xl border border-[#00E187]/20 bg-[#00E187]/10">
          <WifiOff className="h-11 w-11 text-[#00E187]" />
        </div>

        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-[#00E187]">
          Connection unavailable
        </p>

        <h1 className="mb-4 text-3xl font-bold tracking-tight">
          You&apos;re Offline
        </h1>

        <p className="mb-8 leading-relaxed text-zinc-400">
          It looks like you are not connected to the internet.
          Check your connection and try again.
        </p>

        <button
          type="button"
          onClick={handleRetry}
          className="inline-flex items-center gap-2 rounded-xl bg-[#00E187] px-6 py-3 font-semibold text-black transition-colors hover:bg-[#00c977] focus:outline-none focus:ring-2 focus:ring-[#00E187] focus:ring-offset-2 focus:ring-offset-[#09090b]"
        >
          <RefreshCw size={18} />
          Try Again
        </button>

        <p className="mt-8 text-sm text-zinc-600">
          Sami Dev. · Offline Mode
        </p>
      </section>
    </main>
  );
}
