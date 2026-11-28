"use client";

import SamiGlass from "./SamiGlass";

export default function GlassButton({
  children,
  className = "",
  optical = false,
  as: Tag = "button",
  type = "button",
  disabled = false,
  ...props
}) {
  const isButton = Tag === "button";

  return (
    <SamiGlass
      as={Tag}
      type={isButton ? type : undefined}
      disabled={isButton ? disabled : undefined}
      optical={optical}
      className={`sami-glass-button ${className}`.trim()}
      aria-disabled={!isButton && disabled ? true : undefined}
      {...props}
    >
      {children}
    </SamiGlass>
  );
}
