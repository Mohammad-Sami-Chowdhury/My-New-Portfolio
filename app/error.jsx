"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error("Application route error:", error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-5 py-16 text-white">
      <section
        role="alert"
        className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.03] p-7 text-center shadow-2xl shadow-black/20 sm:p-10"
      >
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-amber-400/20 bg-amber-400/10 text-amber-300">
          <AlertTriangle size={25} />
        </div>
        <h1 className="mt-6 text-2xl font-bold sm:text-3xl">This page couldn&apos;t load</h1>
        <p className="mt-3 text-sm leading-7 text-white/55">
          Something went wrong while opening this page. You can retry, or return to the homepage.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-[#06130d] transition hover:brightness-95"
          >
            <RefreshCw size={16} /> Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-white/75 transition hover:border-accent/40 hover:text-accent"
          >
            Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}
