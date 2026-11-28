"use client";

import SamiGlass from "./SamiGlass";

export default function GlassNavbar({
  children,
  className = "",
  as = "nav",
  ...props
}) {
  return (
    <SamiGlass
      as={as}
      className={`sami-glass-navbar ${className}`.trim()}
      {...props}
    >
      {children}
    </SamiGlass>
  );
}
