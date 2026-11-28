"use client";

import SamiGlass from "./SamiGlass";

export default function GlassNavbar({
  children,
  className = "",
  optical = false,
  as = "nav",
  ...props
}) {
  return (
    <SamiGlass
      as={as}
      optical={optical}
      className={`sami-glass-navbar ${className}`.trim()}
      {...props}
    >
      {children}
    </SamiGlass>
  );
}
