"use client";

import { useEffect, useRef } from "react";
import "./sami-glass.css";

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform vec2 uTextureSize;
uniform float uTime;
uniform float uIntensity;
uniform float uRefraction;
uniform float uChromatic;
uniform float uHasBackground;
uniform sampler2D uBackground;

float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Cover-crop the source texture without stretching it.
vec2 coverUv(vec2 uv) {
  float screenAspect = uResolution.x / max(uResolution.y, 1.0);
  float imageAspect = uTextureSize.x / max(uTextureSize.y, 1.0);
  if (screenAspect > imageAspect) {
    uv.y = (uv.y - 0.5) * imageAspect / screenAspect + 0.5;
  } else {
    uv.x = (uv.x - 0.5) * screenAspect / imageAspect + 0.5;
  }
  return clamp(uv, 0.001, 0.999);
}

vec4 backgroundAt(vec2 uv) {
  return texture2D(uBackground, coverUv(uv));
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // A soft convex lens profile: strongest near the centre,
  // fading smoothly towards the edge of the glass surface.
  float radius = length(p / vec2(max(aspect * 0.5, 0.001), 0.5));
  float lens = pow(max(0.0, 1.0 - smoothstep(0.0, 1.0, radius)), 1.45);
  vec2 radial = p / max(length(p), 0.0001);
  vec2 pointer = (uPointer - 0.5) * vec2(aspect, 1.0);
  float pointerInfluence = exp(-length(p - pointer) * 3.0);

  vec2 bend = -radial * (uRefraction / max(uResolution, vec2(1.0))) * lens;
  bend += (pointer - p) * (0.0035 * pointerInfluence * lens);

  vec2 dispersion = radial * (uChromatic / max(uResolution, vec2(1.0))) * lens;
  vec2 sampleUv = uv + bend;

  vec3 refracted;
  refracted.r = backgroundAt(sampleUv + dispersion).r;
  refracted.g = backgroundAt(sampleUv).g;
  refracted.b = backgroundAt(sampleUv - dispersion).b;

  float edgeDistance = roundedBox(p, vec2(aspect * 0.5 - 0.008, 0.492), 0.055);
  float edge = 1.0 - smoothstep(0.0, 0.012, abs(edgeDistance));
  float fresnel = pow(clamp(1.0 - lens, 0.0, 1.0), 2.0);
  float topLight = pow(clamp(1.0 - uv.y, 0.0, 1.0), 3.0);
  float pointerGlow = exp(-length(p - pointer) * 4.5);

  vec3 cool = vec3(0.48, 0.78, 1.0);
  vec3 warm = vec3(1.0, 0.63, 0.82);
  vec3 tint = mix(cool, warm, smoothstep(0.1, 0.9, uv.x));
  float highlight = topLight * 0.10 + pointerGlow * 0.12 + fresnel * 0.12;
  vec3 opticalColor = refracted + tint * (edge * 0.18 + highlight);

  if (uHasBackground > 0.5) {
    gl_FragColor = vec4(opticalColor, 1.0);
  } else {
    float alpha = clamp(edge * 0.42 + highlight * uIntensity, 0.0, 0.68);
    gl_FragColor = vec4(tint * (edge * 0.48 + highlight) * uIntensity, alpha);
  }
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error("[SamiGlass] Shader compile error:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vertex || !fragment) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    return null;
  }
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("[SamiGlass] Program link error:", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export default function SamiGlass({
  children,
  className = "",
  intensity = 1,
  refraction = 22,
  chromaticAberration = 1.6,
  backgroundImage,
  interactive = true,
  adaptive = true,
  optical = true,
  as: Tag = "div",
  style,
  ...props
}) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const intensityRef = useRef(intensity);
  const refractionRef = useRef(refraction);
  const chromaticRef = useRef(chromaticAberration);
  intensityRef.current = intensity;
  refractionRef.current = refraction;
  chromaticRef.current = chromaticAberration;

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return undefined;
    if (!optical) {
      root.dataset.glassFallback = "true";
      return undefined;
    }

    let gl = null;
    let program = null;
    let buffer = null;
    let texture = null;
    let raf = 0;
    let disposed = false;
    let visible = true;
    let lastFrame = 0;
    let textureImage = null;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const glContext = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
      premultipliedAlpha: true,
    });

    if (!glContext) {
      root.dataset.glassFallback = "true";
      return undefined;
    }
    gl = glContext;

    program = createProgram(gl);
    if (!program) {
      root.dataset.glassFallback = "true";
      return undefined;
    }
    delete root.dataset.glassFallback;

    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1, 1, -1, -1, 1, 1, 1,
    ]), gl.STATIC_DRAW);

    gl.useProgram(program);
    const position = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      resolution: gl.getUniformLocation(program, "uResolution"),
      pointer: gl.getUniformLocation(program, "uPointer"),
      textureSize: gl.getUniformLocation(program, "uTextureSize"),
      time: gl.getUniformLocation(program, "uTime"),
      intensity: gl.getUniformLocation(program, "uIntensity"),
      refraction: gl.getUniformLocation(program, "uRefraction"),
      chromatic: gl.getUniformLocation(program, "uChromatic"),
      hasBackground: gl.getUniformLocation(program, "uHasBackground"),
      background: gl.getUniformLocation(program, "uBackground"),
    };

    const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };
    const maxDpr = adaptive ? (coarsePointer ? 1 : 1.35) : 1.5;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const fps = adaptive && coarsePointer ? 30 : 45;
    const frameInterval = 1000 / fps;
    const startedAt = performance.now();

    gl.useProgram(program);
    gl.uniform1i(uniforms.background, 0);
    gl.uniform1f(uniforms.hasBackground, 0);
    gl.uniform2f(uniforms.textureSize, 1, 1);

    function scheduleRender() {
      if (!disposed && visible && !raf) raf = requestAnimationFrame(render);
    }

    function resize() {
      const rect = root.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
        gl.useProgram(program);
        gl.uniform2f(uniforms.resolution, width, height);
        scheduleRender();
      }
    }

    function render(now) {
      raf = 0;
      if (disposed || !visible || gl.isContextLost()) return;
      if (now - lastFrame < frameInterval) {
        scheduleRender();
        return;
      }
      lastFrame = now;

      pointer.x += (pointer.targetX - pointer.x) * 0.18;
      pointer.y += (pointer.targetY - pointer.y) * 0.18;

      gl.useProgram(program);
      gl.uniform2f(uniforms.pointer, pointer.x, pointer.y);
      gl.uniform1f(uniforms.time, (now - startedAt) / 1000);
      gl.uniform1f(uniforms.intensity, Math.min(1.5, Math.max(0, intensityRef.current)));
      gl.uniform1f(uniforms.refraction, Math.min(64, Math.max(0, refractionRef.current)) * dpr);
      gl.uniform1f(uniforms.chromatic, Math.min(8, Math.max(0, chromaticRef.current)) * dpr);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      const pointerMoving =
        Math.abs(pointer.targetX - pointer.x) > 0.001 ||
        Math.abs(pointer.targetY - pointer.y) > 0.001;
      if (pointerMoving && !reducedMotion) scheduleRender();
    }

    function loadBackground() {
      if (!backgroundImage) {
        gl.uniform1f(uniforms.hasBackground, 0);
        scheduleRender();
        return;
      }
      const image = new Image();
      textureImage = image;
      try {
        const sourceUrl = new URL(backgroundImage, window.location.href);
        if (sourceUrl.origin !== window.location.origin) image.crossOrigin = "anonymous";
      } catch {
        root.dataset.glassFallback = "true";
        return;
      }
      image.onload = () => {
        if (disposed || textureImage !== image) return;
        if (texture) gl.deleteTexture(texture);
        texture = gl.createTexture();
        if (!texture) {
          root.dataset.glassFallback = "true";
          return;
        }
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        try {
          const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
          const scale = Math.min(1, maxTextureSize / Math.max(image.naturalWidth, image.naturalHeight));
          let source = image;
          let sourceWidth = image.naturalWidth;
          let sourceHeight = image.naturalHeight;
          if (scale < 1) {
            const scaledCanvas = document.createElement("canvas");
            sourceWidth = Math.max(1, Math.floor(image.naturalWidth * scale));
            sourceHeight = Math.max(1, Math.floor(image.naturalHeight * scale));
            scaledCanvas.width = sourceWidth;
            scaledCanvas.height = sourceHeight;
            const context = scaledCanvas.getContext("2d");
            if (!context) throw new Error("Unable to create texture downscale context");
            context.drawImage(image, 0, 0, sourceWidth, sourceHeight);
            source = scaledCanvas;
          }
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
          gl.useProgram(program);
          gl.uniform2f(uniforms.textureSize, sourceWidth, sourceHeight);
          gl.uniform1f(uniforms.hasBackground, 1);
          scheduleRender();
        } catch (error) {
          console.warn("[SamiGlass] Texture upload failed; using CSS fallback.", error);
          gl.deleteTexture(texture);
          texture = null;
          root.dataset.glassFallback = "true";
        }
      };
      image.onerror = () => {
        if (disposed) return;
        root.dataset.glassFallback = "true";
        console.warn("[SamiGlass] Background image could not be loaded. Check its URL and CORS headers.");
      };
      image.src = backgroundImage;
    }

    const onPointerMove = (event) => {
      if (!interactive || coarsePointer || reducedMotion) return;
      const rect = root.getBoundingClientRect();
      pointer.targetX = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      pointer.targetY = 1 - Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
      scheduleRender();
    };
    const onPointerLeave = () => {
      pointer.targetX = 0.5;
      pointer.targetY = 0.5;
      scheduleRender();
    };
    const onContextLost = (event) => {
      event.preventDefault();
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      root.dataset.glassFallback = "true";
    };
    const onContextRestored = () => {
      // Recreate the WebGL resources by reloading the page/component.
      root.dataset.glassFallback = "true";
    };

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        lastFrame = 0;
        scheduleRender();
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }, { threshold: 0.01 });
    const resizeObserver = new ResizeObserver(resize);

    intersectionObserver.observe(root);
    resizeObserver.observe(root);
    root.addEventListener("pointermove", onPointerMove, { passive: true });
    root.addEventListener("pointerleave", onPointerLeave, { passive: true });
    canvas.addEventListener("webglcontextlost", onContextLost, false);
    canvas.addEventListener("webglcontextrestored", onContextRestored, false);

    resize();
    loadBackground();
    scheduleRender();

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      if (texture) gl.deleteTexture(texture);
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      const loseContext = gl.getExtension("WEBGL_lose_context");
      loseContext?.loseContext();
    };
  }, [adaptive, backgroundImage, interactive, optical]);

  return (
    <Tag
      ref={rootRef}
      className={`sami-glass ${className}`.trim()}
      style={{
        ...style,
        ...(backgroundImage ? {
          backgroundImage: `url(${JSON.stringify(backgroundImage)})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        } : {}),
      }}
      data-has-background={backgroundImage ? "true" : undefined}
      {...props}
    >
      <canvas ref={canvasRef} className="sami-glass__shader" aria-hidden="true" />
      <span className="sami-glass__sheen" aria-hidden="true" />
      <span className="sami-glass__content">{children}</span>
    </Tag>
  );
}
