import * as React from "react";
import { cn } from "@/app/lib/utils";
import { Input as GlisseInput, Glass } from "glisse";

const NATIVE_TYPES = new Set(["file", "checkbox", "radio", "range", "color", "image", "submit", "reset", "button"]);

const glassStyle = {
  "--lg-glass-depth": 0.16,
  "--lg-glass-bend": 0.48,
  "--lg-glass-dispersion": 0.28,
  "--lg-glass-zoom": 1.025,
  "--lg-blur": "0px",
  "--lg-filter": "saturate(1.06)",
  "--lg-glass": "color-mix(in srgb, var(--surface) 62%, transparent)",
  "--lg-rim-shine": 0.62,
};

const Input = React.forwardRef(({ className, type = "text", onChange, value, defaultValue, ...props }, forwardedRef) => {
  const inputRef = React.useRef(null);
  React.useImperativeHandle(forwardedRef, () => inputRef.current);

  if (NATIVE_TYPES.has(type)) {
    return (
      <input
        ref={inputRef}
        type={type}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        className={cn(
          "flex h-[48px] rounded-md border border-white/10 focus:border-accent font-light bg-primary px-4 py-5 text-base placeholder:text-white/60 outline-none",
          className
        )}
        {...props}
      />
    );
  }

  const handleValueChange = (nextValue) => {
    if (!onChange) return;
    // Keep the familiar React onChange(event) API for existing form handlers.
    const target = {
      name: props.name,
      value: nextValue,
      type,
    };
    onChange({
      target,
      currentTarget: target,
      preventDefault() {},
      stopPropagation() {},
    });
  };

  return (
    <Glass
      aria-hidden="true"
      className="sami-glass-input-shell"
      style={glassStyle}
    >
      <GlisseInput
        ref={inputRef}
        type={type}
        value={value === undefined ? undefined : String(value)}
        defaultValue={defaultValue === undefined ? undefined : String(defaultValue)}
        onValueChange={handleValueChange}
        className={cn("sami-glisse-input", className)}
        {...props}
      />
    </Glass>
  );
});
Input.displayName = "Input";

export { Input };
