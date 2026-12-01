"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { Search } from "lucide-react";

const DESKTOP_QUERY = "(min-width: 1280px)";

function subscribeToDesktop(callback) {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener?.("change", callback);
  return () => media.removeEventListener?.("change", callback);
}

function getDesktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

export function useIsDesktop() {
  return useSyncExternalStore(
    subscribeToDesktop,
    getDesktopSnapshot,
    getServerSnapshot
  );
}

const DesktopGlass = dynamic(
  () => import("glisse").then((module) => module.Glass),
  { ssr: false }
);
const DesktopButton = dynamic(
  () => import("glisse").then((module) => module.Button),
  { ssr: false }
);
const DesktopInput = dynamic(
  () => import("glisse").then((module) => module.Input),
  { ssr: false }
);
const DesktopSearchField = dynamic(
  () => import("glisse").then((module) => module.SearchField),
  { ssr: false }
);
const DesktopTabBar = dynamic(
  () => import("glisse").then((module) => module.TabBar),
  { ssr: false }
);
const DesktopCheckbox = dynamic(
  () => import("glisse").then((module) => module.Checkbox),
  { ssr: false }
);
const DesktopCombobox = dynamic(
  () => import("glisse").then((module) => module.Combobox),
  { ssr: false }
);

// Glisse's native iOS-style morphing menu is intentionally loaded only
// when the mobile navigation is rendered.
const MobileGlisseMenu = dynamic(
  () => import("glisse").then((module) => module.Menu),
  { ssr: false }
);

export function ResponsiveMenu(props) {
  const isDesktop = useIsDesktop();
  if (isDesktop) return null;
  return <MobileGlisseMenu {...props} />;
}

function cleanMobileStyle(style) {
  if (!style || typeof style !== "object") return style;
  return Object.fromEntries(
    Object.entries(style).filter(([key]) =>
      !key.startsWith("--lg-") &&
      key !== "filter" &&
      key !== "backdropFilter" &&
      key !== "WebkitBackdropFilter" &&
      key !== "boxShadow"
    )
  );
}

export function ResponsiveGlass({ children, className = "", style, interactive, asChild, ...props }) {
  const isDesktop = useIsDesktop();

  if (isDesktop) {
    return (
      <DesktopGlass
        {...props}
        interactive={interactive}
        asChild={asChild}
        className={className}
        style={style}
      >
        {children}
      </DesktopGlass>
    );
  }

  return (
    <div
      {...props}
      className={`${className} sami-mobile-glisse-surface`.trim()}
      style={cleanMobileStyle(style)}
    >
      {children}
    </div>
  );
}

export function ResponsiveButton({ children, className = "", style, icon, size, variant, loading, ...props }) {
  const isDesktop = useIsDesktop();

  if (isDesktop) {
    return (
      <DesktopButton
        {...props}
        size={size}
        variant={variant}
        icon={icon}
        loading={loading}
        className={className}
        style={style}
      >
        {children}
      </DesktopButton>
    );
  }

  return (
    <button
      {...props}
      type={props.type || "button"}
      disabled={props.disabled || loading}
      className={`${className} sami-mobile-glisse-button`.trim()}
      style={cleanMobileStyle(style)}
    >
      {icon}
      {children}
    </button>
  );
}

export function ResponsiveInput({ className = "", style, size, variant, ...props }) {
  const isDesktop = useIsDesktop();

  if (isDesktop) {
    return (
      <DesktopInput
        {...props}
        size={size}
        variant={variant}
        className={className}
        style={style}
      />
    );
  }

  return (
    <input
      {...props}
      className={props.type === "checkbox" || props.type === "radio" ? className : `${className} sami-mobile-glisse-input`.trim()}
      style={props.type === "checkbox" || props.type === "radio" ? style : cleanMobileStyle(style)}
    />
  );
}

export function ResponsiveSearchField({ className = "", style, size, variant, ...props }) {
  const isDesktop = useIsDesktop();

  if (isDesktop) {
    return (
      <DesktopSearchField
        {...props}
        size={size}
        variant={variant}
        className={className}
        style={style}
      />
    );
  }

  return (
    <div className="relative w-full min-w-0">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40"
      />
      <input
        {...props}
        className={`${className} sami-mobile-glisse-input`.trim()}
        style={cleanMobileStyle(style)}
      />
    </div>
  );
}

export function ResponsiveCheckbox({ className = "", style, ...props }) {
  const isDesktop = useIsDesktop();

  if (isDesktop) {
    return (
      <DesktopCheckbox
        {...props}
        className={className}
        style={style}
      />
    );
  }

  return (
    <input
      {...props}
      type={props.type || "checkbox"}
      className={className}
      style={cleanMobileStyle(style)}
    />
  );
}

export function ResponsiveCombobox({
  items = [],
  value,
  onValueChange,
  placeholder,
  className = "",
  style,
  ...props
}) {
  const isDesktop = useIsDesktop();

  if (isDesktop) {
    return (
      <DesktopCombobox
        {...props}
        items={items}
        value={value}
        onValueChange={onValueChange}
        placeholder={placeholder}
        className={className}
        style={style}
      />
    );
  }

  return (
    <select
      {...props}
      value={value ?? ""}
      onChange={(event) => onValueChange?.(event.target.value || null)}
      className={`sami-mobile-glisse-input rounded-xl px-3 py-3 text-sm ${className}`.trim()}
      style={cleanMobileStyle(style)}
    >
      {placeholder && !items.some((item) => item.value === "") && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {items.map((item) => (
        <option key={item.value} value={item.value}>
          {item.label ?? item.value}
        </option>
      ))}
    </select>
  );
}

export function ResponsiveTabBar({ items = [], value, link: LinkComponent, className = "", ...props }) {
  const isDesktop = useIsDesktop();

  if (isDesktop) {
    return (
      <DesktopTabBar
        {...props}
        items={items}
        value={value}
        link={LinkComponent}
        className={className}
      />
    );
  }

  const ItemLink = LinkComponent || "a";

  return (
    <div className={`${className} flex flex-wrap items-center gap-1`.trim()}>
      {items.map((item) => {
        const active = item.value === value;
        return (
          <ItemLink
            key={item.value}
            href={item.href || item.value}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3 py-2 text-sm font-medium transition-colors ${active ? "bg-[var(--accent)]/10 text-[var(--accent)]" : "text-white/70 hover:bg-white/5 hover:text-white"}`}
          >
            {item.label}
          </ItemLink>
        );
      })}
    </div>
  );
}
