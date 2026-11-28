# SamiGlass

A portfolio-focused adaptive glass surface. It uses a small custom WebGL 1.0 shader for **explicit image-texture refraction** and falls back to CSS when WebGL is unavailable.

## Usage

```jsx
import SamiGlass from "@/components/sami-glass/SamiGlass";

<SamiGlass
  backgroundImage="/images/scene.webp"
  refraction={22}
  chromaticAberration={1.6}
  intensity={1}
  interactive
  adaptive
>
  <h2>Glass content</h2>
</SamiGlass>
```

## Props

- `backgroundImage`: optional same-origin image URL or CORS-enabled image URL. This is the actual texture sampled by the shader.
- `refraction`: displacement strength in approximate CSS-pixel units (0–64).
- `chromaticAberration`: RGB channel separation strength (0–8).
- `intensity`: highlight intensity (0–1.5).
- `interactive`: enables pointer-driven lens response.
- `adaptive`: caps device pixel ratio and frame rate.
- `optical`: set to `false` for CSS-only glass; avoids creating a WebGL context.
- `as`: optional HTML element tag.

## Important limitation

WebGL cannot directly sample arbitrary live DOM/HTML behind an element. For real refraction, provide a controlled image texture or build a dedicated background-capture/render pipeline. This implementation deliberately does not capture the entire page every frame. Remote textures must permit CORS access.

## Performance notes

- WebGL draws on demand; it does not run an idle animation loop.
- The canvas is paused while outside the viewport.
- Adaptive DPR/FPS caps are applied.
- Use one optical WebGL surface for the main demo/hero and `optical={false}` for decorative cards to avoid consuming multiple WebGL contexts.
- CSS backdrop-filter and a static image fallback remain available when WebGL or texture loading fails.
- Test on actual target phones; the configured limits are safeguards, not a guarantee of a particular FPS or temperature.
