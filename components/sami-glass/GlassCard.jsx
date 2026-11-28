"use client";

import SamiGlass from "./SamiGlass";

export default function GlassCard({
  children,
  className = "",
  as = "article",
  ...props
}) {
  return (
    <SamiGlass
      as={as}
      className={`sami-glass-card ${className}`.trim()}
      {...props}
    >
      {children}
    </SamiGlass>
  );
}
