"use client";

import { useState } from "react";
import SamiGlass from "@/components/sami-glass/SamiGlass";

export default function GlassLabPage() {
  const [intensity, setIntensity] = useState(1);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080d16] px-5 py-20 text-white">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-24 top-16 h-80 w-80 rounded-full bg-cyan-500/30 blur-[100px]" />
        <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-violet-500/30 blur-[110px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-rose-500/20 blur-[100px]" />
        <div className="absolute inset-0 opacity-[.13]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
      </div>

      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center gap-10">
        <header className="max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[.35em] text-cyan-200/80">Experimental rendering lab</p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Liquid Glass</h1>
          <p className="mt-5 text-sm leading-7 text-white/65 sm:text-base">
            An adaptive glass surface with a lightweight WebGL highlight layer, pointer-reactive lighting and a CSS fallback.
            Move your pointer across the panel to explore the light response.
          </p>
        </header>

        <SamiGlass className="w-full max-w-3xl p-7 sm:p-12" intensity={intensity} adaptive>
          <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-lg">
              <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-cyan-100">WEBGL · ADAPTIVE</span>
              <h2 className="mt-5 text-3xl font-semibold sm:text-5xl">Light, shaped by glass.</h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-white/70">
                A reusable surface designed for portfolio cards, navigation elements and focused hero content.
              </p>
            </div>
            <div className="shrink-0 rounded-2xl border border-white/15 bg-white/10 px-5 py-4">
              <p className="text-xs text-white/55">Rendering mode</p>
              <p className="mt-1 font-medium">Adaptive WebGL</p>
            </div>
          </div>
        </SamiGlass>

        <section className="grid w-full gap-4 sm:grid-cols-3">
          {["Refined highlights", "Pointer response", "CSS fallback"].map((label, index) => (
            <SamiGlass key={label} className="p-5" intensity={intensity * 0.8}>
              <span className="text-xs text-white/45">0{index + 1}</span>
              <h3 className="mt-3 font-medium">{label}</h3>
              <p className="mt-2 text-xs leading-6 text-white/55">A small, composable glass surface for the portfolio UI.</p>
            </SamiGlass>
          ))}
        </section>

        <SamiGlass className="w-full max-w-md p-6">
          <label htmlFor="glass-intensity" className="flex items-center justify-between text-sm">
            <span>Highlight intensity</span>
            <span className="font-mono text-cyan-100">{intensity.toFixed(1)}×</span>
          </label>
          <input id="glass-intensity" className="mt-4 w-full accent-cyan-300" type="range" min="0.2" max="1.5" step="0.1" value={intensity} onChange={(event) => setIntensity(Number(event.target.value))} />
        </SamiGlass>

        <p className="max-w-2xl text-center text-xs leading-6 text-white/40">
          Note: this first production slice uses CSS backdrop blur plus a custom WebGL lighting and edge shader. True screen-space refraction of arbitrary HTML requires a separate background-capture pipeline and is intentionally not simulated as if it were physically accurate.
        </p>
      </div>
    </main>
  );
}
