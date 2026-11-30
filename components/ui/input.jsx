import * as React from "react";
import { cn } from "@/app/lib/utils";
import { Input as GlisseInput } from "glisse";

const NATIVE_TYPES = new Set(["file", "checkbox", "radio", "range", "color", "image", "submit", "reset", "button"]);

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
    <GlisseInput
      ref={inputRef}
      type={type}
      value={value === undefined ? undefined : String(value)}
      defaultValue={defaultValue === undefined ? undefined : String(defaultValue)}
      onValueChange={handleValueChange}
      className={cn("sami-glisse-input", className)}
      {...props}
    />
  );
});
Input.displayName = "Input";

export { Input };
