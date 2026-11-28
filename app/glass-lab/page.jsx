"use client";

import { useState } from "react";
import SamiGlass from "@/components/sami-glass/SamiGlass";

function RangeControl({label,value,min,max,step=1,onChange,suffix=""}) {
 return <label className="block text-sm"><span className="flex items-center justify-between gap-3"><span>{label}</span><span className="font-mono text-cyan-100">{Number(value).toFixed(step<1?2:0)}{suffix}</span></span><input className="mt-4 w-full accent-cyan-300" type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))}/></label>;
}

export default function GlassLabPage(){
 const [intensity,setIntensity]=useState(1),[refraction,setRefraction]=useState(22),[dispersion,setDispersion]=useState(1.6);
 const [thickness,setThickness]=useState(1.1),[elasticity,setElasticity]=useState(.8),[roughness,setRoughness]=useState(.18);
 const [capture,setCapture]=useState(false);
 return <main className="relative min-h-screen overflow-hidden bg-[#080d16] px-5 py-16 text-white sm:py-20">
  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true"><div className="absolute -left-24 top-16 h-80 w-80 rounded-full bg-cyan-500/30 blur-[100px]"/><div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-violet-500/30 blur-[110px]"/><div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-rose-500/20 blur-[100px]"/><div className="absolute inset-0 opacity-[.13]" style={{backgroundImage:"linear-gradient(rgba(255,255,255,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.12) 1px,transparent 1px)",backgroundSize:"48px 48px"}}/></div>
  <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center gap-9">
   <header className="max-w-2xl text-center"><p className="mb-3 text-xs font-semibold uppercase tracking-[.35em] text-cyan-200/80">SamiGlass · Experimental rendering lab</p><h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Liquid Glass Engine</h1><p className="mt-5 text-sm leading-7 text-white/65 sm:text-base">Tune the lens, elastic response and optical properties. Move your pointer over the glass or drag on touch devices.</p></header>
   <SamiGlass className="w-full max-w-3xl p-7 sm:p-12" backgroundImage="/glass-lab-background.svg" intensity={intensity} refraction={refraction} chromaticAberration={dispersion} thickness={thickness} elasticity={elasticity} roughness={roughness} adaptive>
    <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between"><div className="max-w-lg"><span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-cyan-100">WEBGL · ELASTIC LENS · RGB DISPERSION</span><h2 className="mt-5 text-3xl font-semibold sm:text-5xl">Light, bent by glass.</h2><p className="mt-4 max-w-md text-sm leading-7 text-white/80">The surface responds to pointer pressure with a spring-smoothed lens profile, thickness-weighted refraction and spectral edge separation.</p></div><div className="shrink-0 rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md"><p className="text-xs text-white/65">Rendering mode</p><p className="mt-1 font-medium">Adaptive WebGL shader</p></div></div>
   </SamiGlass>
   <section className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <SamiGlass className="p-5" optical={false}><RangeControl label="Highlight intensity" value={intensity} min={0} max={1.5} step={.1} onChange={setIntensity} suffix="×"/></SamiGlass>
    <SamiGlass className="p-5" optical={false}><RangeControl label="Refraction" value={refraction} min={0} max={64} onChange={setRefraction} suffix=" px"/></SamiGlass>
    <SamiGlass className="p-5" optical={false}><RangeControl label="Chromatic aberration" value={dispersion} min={0} max={8} step={.2} onChange={setDispersion} suffix=" px"/></SamiGlass>
    <SamiGlass className="p-5" optical={false}><RangeControl label="Glass thickness" value={thickness} min={.1} max={3} step={.1} onChange={setThickness}/></SamiGlass>
    <SamiGlass className="p-5" optical={false}><RangeControl label="Elasticity" value={elasticity} min={0} max={2} step={.1} onChange={setElasticity}/></SamiGlass>
    <SamiGlass className="p-5" optical={false}><RangeControl label="Surface roughness" value={roughness} min={0} max={1} step={.05} onChange={setRoughness}/></SamiGlass>
   </section>
   <section className="w-full rounded-3xl border border-white/10 bg-white/[.035] p-5 sm:p-7">
    <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm font-semibold">DOM capture experiment</p><p className="mt-1 text-xs leading-5 text-white/55">Snapshots a styled DOM target into a WebGL texture using SVG foreignObject.</p></div><button type="button" onClick={()=>setCapture(v=>!v)} className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm hover:bg-white/15">{capture?"Disable capture":"Enable DOM capture"}</button></div>
    <div id="glass-dom-source" className="mt-5 overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-cyan-500/30 via-violet-500/25 to-rose-500/30 p-6"><p className="text-xs uppercase tracking-[.25em] text-white/65">Captured HTML source</p><div className="mt-4 grid grid-cols-3 gap-3"><div className="h-16 rounded-xl bg-cyan-300/60"/><div className="h-16 rounded-xl bg-fuchsia-300/60"/><div className="h-16 rounded-xl bg-amber-200/60"/></div><p className="mt-4 text-lg font-semibold">Live DOM snapshot</p><p className="mt-1 text-xs text-white/65">A selected HTML element becomes the sampled texture.</p></div>
    {capture&&<SamiGlass className="mt-5 p-6" captureTarget="#glass-dom-source" refraction={28} chromaticAberration={2.4} thickness={1.4} elasticity={1.1}><p className="text-xs uppercase tracking-widest">Captured texture preview</p><p className="mt-2 text-xl font-semibold">DOM → SVG → Canvas → WebGL</p><p className="mt-2 text-xs text-white/70">Best-effort browser capture; complex or cross-origin content may fall back to CSS.</p></SamiGlass>}
   </section>
   <div className="grid w-full gap-4 sm:grid-cols-3"><SamiGlass optical={false} className="p-5"><p className="text-xs text-white/70">01 · Elastic response</p><h3 className="mt-3 font-medium">Spring-smoothed lens</h3><p className="mt-2 text-xs leading-6 text-white/65">Pointer pressure bends the height profile and creates a damped travelling ripple.</p></SamiGlass><SamiGlass optical={false} className="p-5"><p className="text-xs text-white/70">02 · Optical model</p><h3 className="mt-3 font-medium">Thickness & Fresnel</h3><p className="mt-2 text-xs leading-6 text-white/65">Curvature estimates normals and drives refraction, spectral separation and specular response.</p></SamiGlass><SamiGlass optical={false} className="p-5"><p className="text-xs text-white/70">03 · Adaptive runtime</p><h3 className="mt-3 font-medium">On-demand rendering</h3><p className="mt-2 text-xs leading-6 text-white/65">Visibility pausing and adaptive pixel ratio reduce unnecessary GPU work.</p></SamiGlass></div>
   <p className="max-w-3xl text-center text-xs leading-6 text-white/40">This is an advanced real-time 2D optical approximation, not a full ray tracer. DOM capture depends on browser foreignObject support and page content; use a supplied image texture for deterministic results. Validate on real phones before production use.</p>
  </div>
 </main>;
}
