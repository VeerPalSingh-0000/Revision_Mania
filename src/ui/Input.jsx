// src/ui/Input.jsx
import React, { forwardRef } from "react";
import { AlertTriangle } from "lucide-react";

export const Field = ({ label, htmlFor, hint, error, rightSlot, className = "", children }) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    {(label || rightSlot) && (
      <div className="flex items-center justify-between gap-2">
        {label && (
          <label
            htmlFor={htmlFor}
            className="text-[12px] font-medium text-text-2"
          >
            {label}
          </label>
        )}
        {rightSlot}
      </div>
    )}
    {children}
    {error ? (
      <p className="flex items-center gap-1.5 text-[12px] text-danger" role="alert">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
        <span>{error}</span>
      </p>
    ) : hint ? (
      <p className="text-[12px] text-text-3">{hint}</p>
    ) : null}
  </div>
);

export const Input = forwardRef(function Input(
  { leftIcon, rightIcon, error, className = "", ...props },
  ref,
) {
  return (
    <div className="relative flex items-center w-full">
      {leftIcon && (
        <span className="pointer-events-none absolute left-3 flex items-center text-text-3">
          {leftIcon}
        </span>
      )}
      <input
        ref={ref}
        aria-invalid={error ? true : undefined}
        className={[
          "h-10 w-full rounded-[8px] bg-surface-2 border text-[14px] text-text-1 placeholder:text-text-4 transition-all duration-150",
          "focus:outline-none focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-soft)]",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          error ? "border-danger-line" : "border-line hover:border-line-strong",
          leftIcon ? "pl-9" : "pl-3",
          rightIcon ? "pr-9" : "pr-3",
          className,
        ].join(" ")}
        {...props}
      />
      {rightIcon && (
        <span className="absolute right-2.5 flex items-center text-text-3">
          {rightIcon}
        </span>
      )}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea(
  { error, className = "", rows = 3, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={error ? true : undefined}
      className={[
        "w-full rounded-[8px] bg-surface-2 border px-3 py-2.5 text-[14px] text-text-1 placeholder:text-text-4 transition-all duration-150 resize-y",
        "focus:outline-none focus:border-accent focus:shadow-[0_0_0_3px_var(--accent-soft)]",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        error ? "border-danger-line" : "border-line hover:border-line-strong",
        className,
      ].join(" ")}
      {...props}
    />
  );
});

