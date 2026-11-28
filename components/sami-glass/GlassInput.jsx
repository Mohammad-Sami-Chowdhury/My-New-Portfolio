"use client";

import { useId } from "react";
import SamiGlass from "./SamiGlass";

export default function GlassInput({
  label,
  id,
  className = "",
  inputClassName = "",
  wrapperProps = {},
  ...inputProps
}) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className="sami-glass-input-field">
      {label ? (
        <label className="sami-glass-input-label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      <SamiGlass
        as="div"
        optical={false}
        className={`sami-glass-input-wrap ${className}`.trim()}
        {...wrapperProps}
      >
        <input
          {...inputProps}
          id={inputId}
          className={`sami-glass-input ${inputClassName}`.trim()}
        />
      </SamiGlass>
    </div>
  );
}
