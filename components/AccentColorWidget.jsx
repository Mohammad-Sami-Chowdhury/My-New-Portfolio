
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Grip, Palette, X } from "lucide-react";
import { accentColors, useTheme } from "./ThemeProvider";
import { ResponsiveGlass as Glass, ResponsiveButton as Button } from "@/components/ResponsiveGlisse";

const POSITION_KEY = "sami-accent-widget-position";

const glassButtonStyle = {
  "--lg-glass-depth": 0.48,
  "--lg-glass-bend": 1.7,
  "--lg-glass-dispersion": 1.25,
  "--lg-glass-zoom": 1.18,
  "--lg-blur": "0px",
  "--lg-filter": "saturate(1.3)",
  "--lg-rim-shine": 0.9,
};

export default function AccentColorWidget() {
  const { accent, setAccent } = useTheme();

  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({
    right: 24,
    bottom: 150,
  });
  const [positionReady, setPositionReady] = useState(false);

  const dragRef = useRef(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(POSITION_KEY) || "null"
      );

      if (
        saved &&
        Number.isFinite(saved.right) &&
        Number.isFinite(saved.bottom)
      ) {
        setPosition({
          right: Math.max(
            8,
            Math.min(saved.right, window.innerWidth - 64)
          ),
          bottom: Math.max(
            8,
            Math.min(saved.bottom, window.innerHeight - 64)
          ),
        });
      }
    } catch (error) {}

    setPositionReady(true);
  }, []);

  useEffect(() => {
    if (!positionReady) return;

    try {
      localStorage.setItem(
        POSITION_KEY,
        JSON.stringify(position)
      );
    } catch (error) {}
  }, [position, positionReady]);

  useEffect(() => {
    const move = (event) => {
      if (!dragRef.current) return;

      const dx = event.clientX - dragRef.current.x;
      const dy = event.clientY - dragRef.current.y;

      const right = Math.max(
        8,
        Math.min(
          window.innerWidth - 64,
          dragRef.current.right - dx
        )
      );

      const bottom = Math.max(
        8,
        Math.min(
          window.innerHeight - 64,
          dragRef.current.bottom - dy
        )
      );

      dragRef.current = {
        x: event.clientX,
        y: event.clientY,
        right,
        bottom,
      };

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

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const startDrag = (event) => {
    event.preventDefault();

    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      right: position.right,
      bottom: position.bottom,
    };
  };

  return (
    <div
      className="fixed z-[100] flex flex-col items-end gap-3"
      style={{
        right: position.right,
        bottom: position.bottom,
        touchAction: "none",
      }}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            key="accent-color-panel"
            initial={{
              opacity: 0,
              y: 14,
              scale: 0.94,
              filter: "blur(8px)",
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              filter: "blur(0px)",
            }}
            exit={{
              opacity: 0,
              y: 10,
              scale: 0.96,
              filter: "blur(6px)",
            }}
            transition={{
              type: "spring",
              stiffness: 380,
              damping: 28,
              mass: 0.7,
            }}
            className="sami-accent-glass-panel relative w-60 origin-bottom-right rounded-[22px] border p-4 shadow-2xl"
            style={{
              borderColor:
                "color-mix(in srgb, var(--border) 72%, transparent)",
              color: "var(--foreground)",
              boxShadow: "0 18px 55px rgba(0,0,0,.28)",
            }}
          >
            <Glass
              aria-hidden="true"
              className="sami-accent-glass-surface"
              style={{
                ...glassButtonStyle,
                "--lg-glass": "color-mix(in srgb, var(--surface) 68%, transparent)",
                "--lg-glass-depth": 0.28,
                "--lg-glass-bend": 0.92,
                "--lg-glass-dispersion": 0.46,
                "--lg-glass-zoom": 1.06,
              }}
            />

            <div className="relative z-10">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">
                    Accent color
                  </p>

                  <p
                    className="text-xs"
                    style={{ color: "var(--muted)" }}
                  >
                    Personalize your experience
                  </p>
                </div>

                {/* Close Glass Button */}
                <Glass
                  className="sami-accent-button-glass"
                  style={{
                    ...glassButtonStyle,
                    borderRadius: 999,
                    "--lg-glass":
                      "color-mix(in srgb, var(--surface) 55%, transparent)",
                  }}
                >
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setOpen(false)}
                    aria-label="Close color picker"
                    className="!h-8 !min-h-0 !w-8 !p-0 rounded-full !border-0 !bg-transparent"
                    style={{ color: "var(--foreground)" }}
                  >
                    <X size={16} />
                  </Button>
                </Glass>
              </div>

              <div className="grid grid-cols-4 justify-items-center gap-x-3 gap-y-4 py-1">
                {accentColors.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    title={color.name}
                    aria-label={color.name}
                    aria-pressed={accent === color.value}
                    onClick={() => setAccent(color.value)}
                    className="flex h-10 w-10 items-center justify-center rounded-full transition duration-200 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
                    style={{
                      backgroundColor: color.value,
                      outline:
                        accent === color.value
                          ? "2px solid var(--foreground)"
                          : "none",
                      outlineOffset: "3px",
                      boxShadow:
                        "0 3px 12px rgba(0,0,0,.18), inset 0 1px 1px rgba(255,255,255,.35)",
                    }}
                  >
                    {accent === color.value && (
                      <Check
                        size={18}
                        className="text-white drop-shadow"
                      />
                    )}
                  </button>
                ))}
              </div>

              <p
                className="mt-4 text-[11px]"
                style={{ color: "var(--muted)" }}
              >
                Use the grip to move this controller.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-2">

        {/* Grip Glass Button */}
        <Glass
          className="sami-accent-button-glass"
          style={{
            ...glassButtonStyle,
            borderRadius: 999,
            "--lg-glass":
              "color-mix(in srgb, var(--surface) 58%, transparent)",
          }}
        >
          <Button
            type="button"
            onPointerDown={startDrag}
            aria-label="Drag color controller"
            title="Drag to move"
            className="!min-h-0 !h-10 !w-10 !p-0 flex cursor-grab items-center justify-center rounded-full !border-0 !bg-transparent shadow-none active:cursor-grabbing"
            style={{ color: "var(--foreground)" }}
          >
            <Grip size={17} />
          </Button>
        </Glass>

        {/* Palette Glass Button */}
        <Glass
          className="sami-accent-button-glass"
          style={{
            ...glassButtonStyle,
            borderRadius: 999,
            "--lg-glass": `color-mix(in srgb, ${accent} 48%, transparent)`,
            "--lg-glass-depth": 0.62,
            "--lg-glass-bend": 1.85,
            "--lg-glass-dispersion": 1.35,
            "--lg-glass-zoom": 1.2,
          }}
        >
          <Button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label="Open accent color picker"
            title="Customize accent color"
            className="!min-h-0 !h-12 !w-12 !p-0 flex items-center justify-center rounded-full !border-0 !bg-transparent shadow-none transition hover:scale-105"
            style={{
              color: "#fff",
              filter: "drop-shadow(0 1px 2px rgba(0,0,0,.35))",
            }}
          >
            <Palette size={21} />
          </Button>
        </Glass>

      </div>
    </div>
  );
}
