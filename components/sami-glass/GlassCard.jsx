"use client";

import SamiGlass from "./SamiGlass";

export default function GlassCard({
  children,
  className = "",
  optical = false,
  as = "article",
  ...props
}) {
  return (
    <SamiGlass
      as={as}
      optical={optical}
      className={`sami-glass-card ${className}`.trim()}
      {...props}
    >
      {children}
    </SamiGlass>
  );
}
