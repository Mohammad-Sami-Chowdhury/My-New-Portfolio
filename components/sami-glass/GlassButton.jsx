"use client";

import SamiGlass from "./SamiGlass";

export default function GlassButton({
  children,
  className = "",
  type = "button",
  disabled = false,
  ...props
}) {
  return (
    <SamiGlass
      as="button"
      type={type}
      disabled={disabled}
      className={`sami-glass-button ${className}`.trim()}
      aria-disabled={disabled || undefined}
      {...props}
    >
      {children}
    </SamiGlass>
  );
}
