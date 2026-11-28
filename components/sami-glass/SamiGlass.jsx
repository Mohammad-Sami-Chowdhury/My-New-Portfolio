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
uniform float uTime;
uniform float uReducedMotion;
uniform float uIntensity;

float roundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 uv = vUv;
  vec2 p = (uv - 0.5) * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float edge = roundedBox(p, vec2(aspect * 0.5 - 0.008, 0.492), 0.055);
  float aa = 0.0035;
  float rim = 1.0 - smoothstep(-aa * 1.5, aa * 1.5, abs(edge));
  float inside = 1.0 - smoothstep(-aa, aa, edge);

  vec2 pointer = (uPointer - 0.5) * vec2(aspect, 1.0);
  float pointerGlow = exp(-length(p - pointer) * 4.5);
  float topLight = pow(clamp(1.0 - uv.y, 0.0, 1.0), 3.0);
  float sideLight = pow(clamp(1.0 - abs(uv.x - 0.5) * 2.0, 0.0, 1.0), 5.0);

  float wave = sin((uv.x * 9.0 + uv.y * 6.0) + (uReducedMotion > 0.5 ? 0.0 : uTime * 0.22));
  float caustic = pow(max(0.0, wave * 0.5 + 0.5), 18.0) * 0.08;
  float strength = uIntensity;

  vec3 cool = vec3(0.48, 0.78, 1.0);
  vec3 warm = vec3(1.0, 0.63, 0.82);
  vec3 highlight = mix(cool, warm, smoothstep(0.1, 0.9, uv.x));
  float specular = (pointerGlow * 0.22 + topLight * 0.10 + sideLight * 0.035);
  float alpha = (rim * 0.46 + inside * (specular + caustic)) * strength;
  vec3 color = highlight * (rim * 0.52 + specular + caustic);

  gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.72));
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vertex || !fragment) return null;
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export default function SamiGlass({
  children,
  className = "",
  intensity = 1,
  interactive = true,
  adaptive = true,
  as: Tag = "div",
  ...props
}) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
      premultipliedAlpha: true,
    });

    if (!gl) {
      root.dataset.glassFallback = "true";
      return;
    }

    const program = createProgram(gl);
    if (!program) {
      root.dataset.glassFallback = "true";
      return;
    }

    const buffer = gl.createBuffer();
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
      time: gl.getUniformLocation(program, "uTime"),
      reduced: gl.getUniformLocation(program, "uReducedMotion"),
      intensity: gl.getUniformLocation(program, "uIntensity"),
    };

    const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };
    const maxDpr = adaptive ? (coarsePointer ? 1 : 1.35) : 1.5;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const fps = adaptive && coarsePointer ? 30 : 45;
    const frameInterval = 1000 / fps;
    let frame = 0;
    let lastFrame = 0;
    let startTime = performance.now();
    let visible = true;
    let disposed = false;

    const resize = () => {
      const rect = root.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
        gl.uniform2f(uniforms.resolution, width, height);
      }
    };

    const onPointerMove = (event) => {
      if (!interactive || coarsePointer) return;
      const rect = root.getBoundingClientRect();
      pointer.targetX = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      pointer.targetY = 1 - Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    };
    const onPointerLeave = () => {
      pointer.targetX = 0.5;
      pointer.targetY = 0.5;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        lastFrame = 0;
        frame = requestAnimationFrame(render);
      } else {
        cancelAnimationFrame(frame);
      }
    }, { threshold: 0.01 });

    const resizeObserver = new ResizeObserver(resize);
    observer.observe(root);
    resizeObserver.observe(root);
    root.addEventListener("pointermove", onPointerMove, { passive: true });
    root.addEventListener("pointerleave", onPointerLeave, { passive: true });
    resize();

    function render(now) {
      if (disposed || !visible) return;
      if (!reducedMotion) frame = requestAnimationFrame(render);
      if (now - lastFrame < frameInterval) return;
      lastFrame = now;
      pointer.x += (pointer.targetX - pointer.x) * 0.085;
      pointer.y += (pointer.targetY - pointer.y) * 0.085;
      gl.useProgram(program);
      gl.uniform2f(uniforms.pointer, pointer.x, pointer.y);
      gl.uniform1f(uniforms.time, (now - startTime) / 1000);
      gl.uniform1f(uniforms.reduced, reducedMotion ? 1 : 0);
      gl.uniform1f(uniforms.intensity, Math.min(1.5, Math.max(0, intensityRef.current)));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    frame = requestAnimationFrame(render);

    const onContextLost = (event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      root.dataset.glassFallback = "true";
    };
    canvas.addEventListener("webglcontextlost", onContextLost, false);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      const loseContext = gl.getExtension("WEBGL_lose_context");
      loseContext?.loseContext();
    };
  }, [adaptive, interactive]);

  return (
    <Tag
      ref={rootRef}
      className={`sami-glass ${className}`.trim()}
      {...props}
    >
      <canvas ref={canvasRef} className="sami-glass__shader" aria-hidden="true" />
      <span className="sami-glass__sheen" aria-hidden="true" />
      <span className="sami-glass__content">{children}</span>
    </Tag>
  );
}
