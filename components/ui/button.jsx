import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { Button as GlisseButton, Glass } from "glisse";
import { cn } from "@/app/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-base font-semibold ring-offset-white transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#19332F] text-white border-accent border-[1px] hover:bg-accent-hover hover:text-[#1C1C22]",
        primary: "bg-primary text-white",
        outline: "border border-accent bg-transparent text-accent hover:bg-accent hover:text-primary",
      },
      size: {
        default: "h-[44px] px-6",
        sm: "h-[48px] px-6",
        lg: "h-[56px] px-8 text-sm uppercase tracking-[2px]",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

const glassStyle = (variant) => ({
  "--lg-glass-depth": 0.3,
  "--lg-glass-bend": 1.05,
  "--lg-glass-dispersion": 0.48,
  "--lg-glass-zoom": 1.08,
  "--lg-blur": "0px",
  "--lg-glass":
    variant === "primary"
      ? "color-mix(in srgb, var(--accent) 82%, transparent)"
      : "color-mix(in srgb, var(--surface) 48%, transparent)",
  "--lg-rim-shine": 0.78,
});

const Button = React.forwardRef(
  ({ className, variant = "default", size = "default", asChild = false, style, ...props }, ref) => {
    const innerClassName = cn(
      "sami-glisse-button",
      buttonVariants({ variant, size }),
      className
    );
    const liquidStyle = { ...glassStyle(variant), ...style };

    // A custom child (usually a Next Link) needs a Glass surface of its own.
    // Native Glisse buttons already render their own glass and must not be wrapped.
    if (asChild) {
      return (
        <Glass
          className="sami-glass-button-shell"
          style={liquidStyle}
        >
          <Slot
            ref={ref}
            className={innerClassName}
            style={style}
            {...props}
          />
        </Glass>
      );
    }

    return (
      <GlisseButton
        ref={ref}
        variant={variant === "primary" ? "filled" : "glass"}
        tint={variant === "outline" ? "var(--accent)" : undefined}
        size={size === "sm" ? "md" : "lg"}
        className={innerClassName}
        style={liquidStyle}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
