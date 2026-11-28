"use client";

import SamiGlass from "./SamiGlass";

export default function GlassPanel({
  children,
  className = "",
  as = "section",
  ...props
}) {
  return (
    <SamiGlass
      as={as}
      className={`sami-glass-panel ${className}`.trim()}
      {...props}
    >
      {children}
    </SamiGlass>
  );
}
