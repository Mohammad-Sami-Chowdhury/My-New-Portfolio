
"use client";

import { RefreshCw, WifiOff } from "lucide-react";

export default function OfflinePage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <main
      className="flex min-h-screen items-center justify-center px-6"
      style={{
        backgroundColor: "var(--page-bg)",
        color: "var(--foreground)",
      }}
    >
      <section className="w-full max-w-md text-center">
        <div
          className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-3xl border"
          style={{
            borderColor: "color-mix(in srgb, var(--accent) 20%, transparent)",
            backgroundColor: "color-mix(in srgb, var(--accent) 10%, transparent)",
          }}
        >
          <WifiOff
            className="h-11 w-11"
            style={{ color: "var(--accent)" }}
          />
        </div>

        <p
          className="mb-3 text-sm font-semibold uppercase tracking-[0.25em]"
          style={{ color: "var(--accent)" }}
        >
          Connection unavailable
        </p>

        <h1 className="mb-4 text-3xl font-bold tracking-tight">
          You&apos;re Offline
        </h1>

        <p
          className="mb-8 leading-relaxed"
          style={{ color: "var(--muted)" }}
        >
          It looks like you are not connected to the internet.
          Check your connection and try again.
        </p>

        <button
          type="button"
          onClick={handleRetry}
          className="inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2"
          style={{
            backgroundColor: "var(--accent)",
            color: "#000",
            "--tw-ring-color": "var(--accent)",
            "--tw-ring-offset-color": "var(--page-bg)",
          }}
        >
          <RefreshCw size={18} />
          Try Again
        </button>

        <p className="mt-8 text-sm opacity-60">
          Sami Dev. · Offline Mode
        </p>
      </section>
    </main>
  );
}
