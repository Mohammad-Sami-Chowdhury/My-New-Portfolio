"use client";

import SamiGlass from "./SamiGlass";

export default function GlassPanel({
  children,
  className = "",
  optical = false,
  as = "section",
  ...props
}) {
  return (
    <SamiGlass
      as={as}
      optical={optical}
      className={`sami-glass-panel ${className}`.trim()}
      {...props}
    >
      {children}
    </SamiGlass>
  );
}
