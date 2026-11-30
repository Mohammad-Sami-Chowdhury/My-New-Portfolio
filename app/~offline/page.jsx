"use client";

import { RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <main
      className="flex min-h-screen items-center justify-center px-6"
      style={{
        backgroundColor: "#080D0B",
        color: "#F4F4F5",
      }}
    >
      <section className="w-full max-w-md text-center">
        <div
          className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-3xl border"
          style={{
            borderColor: "#41414A",
            backgroundColor: "#292930",
          }}
        >
          <WifiOff
            className="h-11 w-11"
            style={{ color: "#D4D4D8" }}
          />
        </div>

        <p
          className="mb-3 text-sm font-semibold uppercase tracking-[0.25em]"
          style={{ color: "#A1A1AA" }}
        >
          Connection unavailable
        </p>

        <h1 className="mb-4 text-3xl font-bold tracking-tight">
          You&apos;re Offline
        </h1>

        <p
          className="mb-8 leading-relaxed"
          style={{ color: "#A1A1AA" }}
        >
          It looks like you are not connected to the internet.
          Check your connection and try again.
        </p>

        <Button
          type="button"
          onClick={handleRetry}
          className="inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold transition-colors hover:bg-zinc-300 focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-2"
          style={{
            backgroundColor: "#E4E4E7",
            color: "#18181B",
            "--tw-ring-offset-color": "#1C1C22",
          }}
        >
          <RefreshCw size={18} />
          Try Again
        </Button>

        <p className="mt-8 text-sm" style={{ color: "#71717A" }}>
          Sami Dev. · Offline Mode
        </p>
      </section>
    </main>
  );
}
