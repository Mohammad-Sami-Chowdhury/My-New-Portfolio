# SamiGlass — adaptive optical React components

A lightweight WebGL 1.0 glass surface with CSS fallback, pointer-driven elastic deformation, lens refraction, RGB dispersion and thickness-inspired optical shading. No Three.js dependency is required.

## Quick start

```jsx
import { SamiGlass, GlassCard, GlassButton } from "@/components/sami-glass";

<SamiGlass
  backgroundImage="/images/scene.webp"
  refraction={22}
  chromaticAberration={1.6}
  thickness={1.2}
  elasticity={0.9}
  roughness={0.18}
>
  <h2>Glass content</h2>
</SamiGlass>
```

## Components

- `SamiGlass`: fully configurable base surface.
- `GlassCard`, `GlassPanel`, `GlassButton`, `GlassInput`, `GlassNavbar`: styled primitives.
- `as`: render the base surface as a chosen HTML tag.
- `backgroundImage`: explicit same-origin or CORS-enabled image texture.
- `captureTarget`: CSS selector for a DOM element to snapshot into a texture using SVG foreignObject. This is a best-effort snapshot, not a browser compositor API; complex CSS, video, canvas, external fonts and cross-origin media may not capture. Mutations and scrolling trigger recapture, so use a small stable target.
- `refraction` (0–64), `chromaticAberration` (0–8), `intensity` (0–1.5).
- `thickness` (0.1–3), `elasticity` (0–2), `roughness` (0–1).
- `interactive`, `adaptive`, `optical` (CSS-only when false), `disableOnCoarsePointer` (skip WebGL on touch-first devices).

## Physics and optical model

The shader estimates a curved lens normal from a height profile and pointer pressure. The pointer response is spring-smoothed and produces a small travelling deformation wave. Refraction is a screen-space, Snell-inspired approximation with thickness-weighted displacement, RGB channel offsets, Fresnel-like rim response and a roughness-controlled specular highlight. This is a real-time stylized 2D shader, not a physically complete ray tracer or a simulation of Apple's private implementation.

## DOM capture caveats

WebGL cannot directly sample arbitrary live DOM. `captureTarget` serializes a styled clone into SVG foreignObject and rasterizes it. Browser support and page content determine whether it works; cross-origin resources can taint or block capture. For guaranteed results, pass `backgroundImage` instead. Avoid capturing the entire document continuously.

## Performance and accessibility

- On-demand rendering, IntersectionObserver pause, ResizeObserver sizing, adaptive DPR/FPS caps.
- Reduced-motion preference disables pointer motion.
- CSS backdrop-filter remains the fallback when WebGL, texture upload or DOM capture is unavailable.
- Prefer one or two optical surfaces per viewport; use `optical={false}` for decorative primitives.
- Validate on real iOS/Android devices before shipping; adaptive limits are safeguards, not an FPS or thermal guarantee.


## Component API

Import the complete library from `@/components/sami-glass`.

- `SamiGlass`: configurable WebGL lens surface.
- `GlassCard`: semantic article card; supports an `as` element override.
- `GlassPanel`: semantic section panel; supports an `as` element override.
- `GlassButton`: native button surface with standard button, form and accessibility props.
- `GlassInput`: accessible labelled native input inside a CSS-only glass shell. Accepts standard input props, `inputClassName`, and optional `wrapperProps`.
- `GlassNavbar`: semantic navigation surface; supports an `as` element override.

Decorative primitives intentionally use the shared CSS glass treatment rather than starting a WebGL context each time. Use `SamiGlass` directly for the full optical shader.

```jsx
import { GlassCard, GlassPanel, GlassButton, GlassInput, GlassNavbar } from "@/components/sami-glass";

<GlassNavbar aria-label="Main navigation">
  <a href="/">Sami Dev.</a>
  <a href="/projects">Projects</a>
</GlassNavbar>
<GlassPanel>
  <GlassCard>
    <h2>Contact</h2>
    <GlassInput label="Email" type="email" placeholder="you@example.com" />
  </GlassCard>
  <GlassButton onClick={handleSubmit}>Send message</GlassButton>
</GlassPanel>
```


## Portfolio integration

The shared header, desktop and mobile navigation, footer, homepage cards, project cards, service cards, blog cards, contact/review forms, resume navigation, vCard, SamiAI and code-snippet workspace now consume these primitives. Decorative cards, panels, navbars and buttons default to CSS-only rendering (`optical={false}`) to avoid multiplying WebGL contexts across a page. Use `SamiGlass` for selected hero/demo surfaces where the optical shader is needed.

