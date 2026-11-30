"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Grip, Palette } from "lucide-react";
import { Modal } from "glisse";
import { accentColors, useTheme } from "./ThemeProvider";
import { Button } from "@/components/ui/button";

const POSITION_KEY = "sami-accent-widget-position";

export default function AccentColorWidget() {
  const { accent, setAccent } = useTheme();
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ right: 24, bottom: 150 });
  const [positionReady, setPositionReady] = useState(false);
  const dragRef = useRef(null);
  const movedRef = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(POSITION_KEY) || "null");
      if (saved && Number.isFinite(saved.right) && Number.isFinite(saved.bottom)) {
        setPosition({
          right: Math.max(8, Math.min(saved.right, window.innerWidth - 64)),
          bottom: Math.max(8, Math.min(saved.bottom, window.innerHeight - 64)),
        });
      }
    } catch (error) {}
    setPositionReady(true);
  }, []);

  useEffect(() => {
    if (!positionReady) return;
    try {
      localStorage.setItem(POSITION_KEY, JSON.stringify(position));
    } catch (error) {}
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
    const stop = () => {
      dragRef.current = null;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    };
  }, []);

  const startDrag = (event) => {
    event.preventDefault();
    movedRef.current = false;
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      right: position.right,
      bottom: position.bottom,
    };
  };

  return (
    <>
      <div
        className="fixed z-[100] flex items-center gap-2"
        style={{ right: position.right, bottom: position.bottom, touchAction: "none" }}
      >
        <Button
          type="button"
          onPointerDown={startDrag}
          aria-label="Drag color controller"
          title="Drag to move"
          className="!min-h-0 !h-10 !w-10 !p-0 flex cursor-grab items-center justify-center rounded-full border shadow-lg active:cursor-grabbing"
          style={{
            background: "var(--surface)",
            color: "var(--foreground)",
            borderColor: "var(--border)",
          }}
        >
          <Grip size={17} />
        </Button>
        <Button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open accent color picker"
          title="Customize accent color"
          className="!min-h-0 !h-12 !w-12 !p-0 flex items-center justify-center rounded-full shadow-xl transition hover:scale-105"
          style={{ background: "var(--accent)", color: "#101014" }}
        >
          <Palette size={21} />
        </Button>
      </div>

      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Accent color"
        footer={
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="grid grid-cols-4 gap-4 py-2">
          {accentColors.map((color) => (
            <button
              key={color.name}
              type="button"
              title={color.name}
              aria-label={color.name}
              aria-pressed={accent === color.value}
              onClick={() => setAccent(color.value)}
              className="flex h-10 w-10 items-center justify-center rounded-full transition hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
              style={{
                backgroundColor: color.value,
                outline: accent === color.value ? "2px solid var(--foreground)" : "none",
                outlineOffset: "3px",
              }}
            >
              {accent === color.value && (
                <Check size={18} className="text-white drop-shadow" />
              )}
            </button>
          ))}
        </div>
        <p className="pt-2 text-xs" style={{ color: "var(--muted)" }}>
          Personalize your experience with an accent color.
        </p>
      </Modal>
    </>
  );
}
