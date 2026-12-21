// src/ui/Segmented.jsx
import React from "react";
import { motion } from "framer-motion";
import { SPRING_SNAPPY } from "../lib/motion";

export function Segmented({
  options,
  value,
  onChange,
  layoutId = "segmented-pill",
  size = "md",
  fullWidth = false,
  ariaLabel,
  className = "",
}) {
  const h = size === "sm" ? "h-8 text-[12px] px-2.5" : "h-9 text-[13px] px-3.5";

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center rounded-full bg-surface-2 border border-line-subtle p-1 ${fullWidth ? "w-full" : ""} ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={[
              "relative inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition-colors cursor-pointer whitespace-nowrap",
              h,
              fullWidth ? "flex-1" : "",
              active ? "text-text-1" : "text-text-3 hover:text-text-2",
            ].join(" ")}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-full bg-surface-1 border border-line shadow-[var(--shadow-1)]"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {opt.icon && <span className="flex items-center shrink-0">{opt.icon}</span>}
              <span>{opt.label}</span>
              {typeof opt.badge === "number" && opt.badge > 0 && (
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent-soft px-1 font-mono text-[10px] font-semibold text-accent">
                  {opt.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

