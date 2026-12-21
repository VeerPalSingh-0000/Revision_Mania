// src/ui/Button.jsx
import React, { forwardRef } from "react";
import { Loader2 } from "lucide-react";

const VARIANT_CLASSES = {
  primary:
    "bg-accent-strong text-accent-fg border border-transparent hover:bg-accent-hover shadow-[inset_0_1px_0_rgba(255,255,255,0.18),var(--shadow-1)]",
  secondary:
    "bg-surface-2 text-text-1 border border-line hover:bg-surface-3 hover:border-line-strong",
  ghost:
    "bg-transparent text-text-2 border border-transparent hover:bg-surface-3 hover:text-text-1",
  "soft-accent":
    "bg-accent-soft text-accent border border-accent-line hover:brightness-110",
  success:
    "bg-success-soft text-success border border-success-line hover:brightness-110",
  danger:
    "bg-danger-soft text-danger border border-danger-line hover:brightness-110",
  "danger-solid":
    "bg-[#DC2626] text-white border border-transparent hover:bg-[#B91C1C]",
  icon:
    "bg-transparent text-text-2 border border-transparent hover:bg-surface-3 hover:text-text-1 p-0",
};

const SIZE_CLASSES = {
  sm: "h-8 px-3 text-[13px] gap-1.5 rounded-[8px]",
  md: "h-10 px-4 text-[14px] gap-2 rounded-[12px]",
  lg: "h-12 px-5 text-[15px] gap-2 rounded-[12px]",
};

const ICON_SIZE_CLASSES = {
  sm: "h-8 w-8 rounded-[8px]",
  md: "h-9 w-9 rounded-[10px]",
  lg: "h-11 w-11 rounded-[12px]",
};

export const Button = forwardRef(function Button(
  {
    variant = "secondary",
    size = "md",
    isLoading = false,
    disabled = false,
    leftIcon,
    rightIcon,
    kbd,
    className = "",
    type = "button",
    children,
    ...props
  },
  ref,
) {
  const isIcon = variant === "icon";
  const isDisabled = disabled || isLoading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={[
        "inline-flex items-center justify-center font-medium whitespace-nowrap transition-all duration-150 select-none cursor-pointer",
        "active:scale-[0.97] disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100",
        "focus-visible:outline-2 focus-visible:outline-offset-2",
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.secondary,
        isIcon ? ICON_SIZE_CLASSES[size] || ICON_SIZE_CLASSES.md : SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className,
      ].join(" ")}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0 flex items-center">{leftIcon}</span>
      )}
      {children}
      {!isLoading && rightIcon && (
        <span className="shrink-0 flex items-center">{rightIcon}</span>
      )}
      {kbd && !isIcon && (
        <kbd className="hidden md:inline-flex ml-1 items-center rounded-[5px] bg-black/15 px-1.5 py-0.5 font-mono text-[11px] leading-none opacity-80">
          {kbd}
        </kbd>
      )}
    </button>
  );
});

