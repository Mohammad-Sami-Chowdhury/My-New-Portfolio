"use client";
import SamiGlass from "./SamiGlass";

export function GlassCard({children,className="",...props}){return <SamiGlass className={`sami-glass-card ${className}`} {...props}>{children}</SamiGlass>;}
export function GlassPanel({children,className="",...props}){return <SamiGlass className={`sami-glass-panel ${className}`} {...props}>{children}</SamiGlass>;}
export function GlassButton({children,className="",...props}){return <SamiGlass as="button" className={`sami-glass-button ${className}`} {...props}>{children}</SamiGlass>;}
export function GlassInput({className="",...props}){return <SamiGlass as="div" optical={false} className={`sami-glass-input-wrap ${className}`}><input className="sami-glass-input" {...props}/></SamiGlass>;}
export function GlassNavbar({children,className="",...props}){return <SamiGlass as="nav" className={`sami-glass-navbar ${className}`} {...props}>{children}</SamiGlass>;}
