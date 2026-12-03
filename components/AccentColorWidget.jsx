"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, Check, Grip, Palette, X } from "lucide-react";
import { accentColors, useTheme } from "./ThemeProvider";
const POSITION_KEY = "sami-accent-widget-position";
export default function AccentColorWidget() {
  const { accent, setAccent } = useTheme();
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ right: 24, bottom: 150 });
  const [positionReady, setPositionReady] = useState(false);
  const dragRef = useRef(null);
  const movedRef = useRef(false);
  useEffect(() => {
    let frameId;
    try {
      const saved = JSON.parse(localStorage.getItem(POSITION_KEY) || "null");
      frameId = window.requestAnimationFrame(() => {
        if (saved && Number.isFinite(saved.right) && Number.isFinite(saved.bottom)) {
          setPosition({
            right: Math.max(8, Math.min(saved.right, window.innerWidth - 64)),
            bottom: Math.max(8, Math.min(saved.bottom, window.innerHeight - 64)),
          });
        }
        setPositionReady(true);
      });
    } catch (error) {
      frameId = window.requestAnimationFrame(() => setPositionReady(true));
    }
    return () => {
      if (frameId !== undefined) window.cancelAnimationFrame(frameId);
    };
  }, []);
  useEffect(() => {
    if (!positionReady) return;
    try { localStorage.setItem(POSITION_KEY, JSON.stringify(position)); } catch (error) {}
  }, [position, positionReady]);
  useEffect(() => {
    const move = (event) => {
      if (!dragRef.current) return;
      const dx = event.clientX - dragRef.current.x;
      const dy = event.clientY - dragRef.current.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) movedRef.current = true;
      const right = Math.max(8, Math.min(window.innerWidth - 64, dragRef.current.right - dx));
      const bottom = Math.max(8, Math.min(window.innerHeight - 64, dragRef.current.bottom - dy));
      dragRef.current = { x: event.clientX, y: event.clientY, right, bottom };
      setPosition({ right, bottom });
    };
    const stop = () => { dragRef.current = null; };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", stop); };
  }, []);
  const startDrag = (event) => {
    event.preventDefault();
    movedRef.current = false;
    dragRef.current = { x: event.clientX, y: event.clientY, right: position.right, bottom: position.bottom };
  };
  return (
    <div className="fixed z-[100] flex flex-col items-end gap-3" style={{ right: position.right, bottom: position.bottom, touchAction: "none" }}>
      {open && <div className="w-60 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl" style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--foreground)" }}>
        <div className="mb-4 flex items-center justify-between">
          <div><p className="text-sm font-semibold">Accent color</p><p className="text-xs" style={{ color: "var(--muted)" }}>Personalize your experience</p></div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close color picker" className="rounded-lg p-1 hover:bg-white/10"><X size={16} /></button>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {accentColors.map((color) => <button key={color.name} type="button" title={color.name} aria-label={color.name} onClick={() => setAccent(color.value)} className="flex h-10 w-10 items-center justify-center rounded-full transition hover:scale-110" style={{ backgroundColor: color.value, outline: accent === color.value ? "2px solid var(--foreground)" : "none", outlineOffset: "3px" }}>{accent === color.value && <Check size={18} className="text-white drop-shadow" />}</button>)}
        </div>
        <p className="mt-4 text-[11px]" style={{ color: "var(--muted)" }}>Use the grip to move this controller.</p>
      </div>}
      <div className="flex items-center gap-2">
        <button type="button" onPointerDown={startDrag} aria-label="Drag color controller" title="Drag to move" className="flex h-10 w-10 cursor-grab items-center justify-center rounded-full border shadow-lg active:cursor-grabbing" style={{ background: "var(--surface)", color: "var(--foreground)", borderColor: "var(--border)" }}><Grip size={17} /></button>
        <button type="button" onClick={() => setOpen((value) => !value)} aria-label="Open accent color picker" title="Customize accent color" className="flex h-12 w-12 items-center justify-center rounded-full shadow-xl transition hover:scale-105" style={{ background: "var(--accent)", color: "#101014" }}><Palette size={21} /></button>
      </div>
    </div>
  );
}
