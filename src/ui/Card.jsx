// src/ui/Card.jsx
import React from "react";

export function Card({ interactive = false, className = "", children, ...props }) {
  return (
    <div
      className={[
        "rounded-[16px] bg-surface-1 border border-line shadow-[var(--shadow-1)]",
        interactive
          ? "transition-all duration-150 hover:border-line-strong hover:shadow-[var(--shadow-2)] hover:-translate-y-[1px]"
          : "",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}

