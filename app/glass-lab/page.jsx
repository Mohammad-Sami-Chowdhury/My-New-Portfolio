"use client";

import { useState } from "react";
import SamiGlass from "@/components/sami-glass/SamiGlass";

export default function GlassLabPage() {
  const [intensity, setIntensity] = useState(1);
  const [refraction, setRefraction] = useState(22);
  const [dispersion, setDispersion] = useState(1.6);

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
          <p className="mb-3 text-xs font-semibold uppercase tracking-[.35em] text-cyan-200/80">Experimental rendering lab · Phase 2</p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Optical Liquid Glass</h1>
          <p className="mt-5 text-sm leading-7 text-white/65 sm:text-base">
            This demo samples a real background texture in WebGL. The lens bends the image, separates RGB channels and responds to pointer movement. Move your pointer across the glass.
          </p>
        </header>

        <SamiGlass
          className="w-full max-w-3xl p-7 sm:p-12"
          backgroundImage="/glass-lab-background.svg"
          intensity={intensity}
          refraction={refraction}
          chromaticAberration={dispersion}
          adaptive
        >
          <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-lg">
              <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-cyan-100">TEXTURE REFRACTION · RGB DISPERSION</span>
              <h2 className="mt-5 text-3xl font-semibold sm:text-5xl">Light, bent by glass.</h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-white/80">
                The pixels behind this surface are sampled and displaced by a lens profile. This is a controlled optical source, not a fake CSS blur.
              </p>
            </div>
            <div className="shrink-0 rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md">
              <p className="text-xs text-white/65">Rendering mode</p>
              <p className="mt-1 font-medium">WebGL texture lens</p>
            </div>
          </div>
        </SamiGlass>

        <div className="grid w-full gap-4 sm:grid-cols-3">
          <SamiGlass className="p-5" backgroundImage="/glass-lab-background.svg" refraction={refraction} chromaticAberration={dispersion}>
            <p className="text-xs text-white/70">01 · Refraction</p>
            <h3 className="mt-3 font-medium">Bent background</h3>
            <p className="mt-2 text-xs leading-6 text-white/65">A lens-shaped UV displacement samples the supplied image texture.</p>
          </SamiGlass>
          <SamiGlass className="p-5" backgroundImage="/glass-lab-background.svg" chromaticAberration={dispersion}>
            <p className="text-xs text-white/70">02 · Dispersion</p>
            <h3 className="mt-3 font-medium">RGB separation</h3>
            <p className="mt-2 text-xs leading-6 text-white/65">Red, green and blue are sampled at slightly different coordinates.</p>
          </SamiGlass>
          <SamiGlass className="p-5" backgroundImage="/glass-lab-background.svg" refraction={refraction}>
            <p className="text-xs text-white/70">03 · Adaptive</p>
            <h3 className="mt-3 font-medium">On-demand rendering</h3>
            <p className="mt-2 text-xs leading-6 text-white/65">The shader redraws on resize and interaction rather than running continuously.</p>
          </SamiGlass>
        </div>

        <section className="grid w-full gap-4 sm:grid-cols-3">
          <SamiGlass className="p-5" backgroundImage="/glass-lab-background.svg">
            <label htmlFor="glass-intensity" className="flex items-center justify-between text-sm">
              <span>Highlight intensity</span><span className="font-mono">{intensity.toFixed(1)}×</span>
            </label>
            <input id="glass-intensity" className="mt-4 w-full accent-cyan-300" type="range" min="0.2" max="1.5" step="0.1" value={intensity} onChange={(event) => setIntensity(Number(event.target.value))} />
          </SamiGlass>
          <SamiGlass className="p-5" backgroundImage="/glass-lab-background.svg">
            <label htmlFor="glass-refraction" className="flex items-center justify-between text-sm">
              <span>Refraction</span><span className="font-mono">{refraction}px</span>
            </label>
            <input id="glass-refraction" className="mt-4 w-full accent-cyan-300" type="range" min="0" max="64" step="1" value={refraction} onChange={(event) => setRefraction(Number(event.target.value))} />
          </SamiGlass>
          <SamiGlass className="p-5" backgroundImage="/glass-lab-background.svg">
            <label htmlFor="glass-dispersion" className="flex items-center justify-between text-sm">
              <span>RGB dispersion</span><span className="font-mono">{dispersion.toFixed(1)}px</span>
            </label>
            <input id="glass-dispersion" className="mt-4 w-full accent-cyan-300" type="range" min="0" max="8" step="0.2" value={dispersion} onChange={(event) => setDispersion(Number(event.target.value))} />
          </SamiGlass>
        </section>

        <p className="max-w-2xl text-center text-xs leading-6 text-white/45">
          The refraction source is an explicit image texture. Arbitrary live HTML cannot be sampled directly by WebGL; a separate DOM capture pipeline would be required and is intentionally not enabled globally for performance.
        </p>
      </div>
    </main>
  );
}
