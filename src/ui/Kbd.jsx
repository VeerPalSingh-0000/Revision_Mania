// src/ui/Kbd.jsx
import React from "react";

export function Kbd({ children, className = "" }) {
  return (
    <kbd
      className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-[5px] bg-surface-3 border border-line font-mono text-[11px] font-medium text-text-3 leading-none ${className}`}
    >
      {children}
    </kbd>
  );
}

