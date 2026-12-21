// src/ui/Logo.jsx
import React from "react";

export function LogoMark({ size = 28, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="19" fill="var(--surface-2)" stroke="var(--line-strong)" strokeWidth="2" />
      <path
        d="M16 42C24 42 26 24 32 24C38 24 40 34 48 20"
        stroke="var(--accent)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="16" cy="42" r="4" fill="var(--accent)" />
      <circle cx="32" cy="24" r="5" fill="var(--accent)" />
      <circle cx="48" cy="20" r="6" fill="var(--success)" />
    </svg>
  );
}

export function Logo({ markSize = 28, showWordmark = true, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <LogoMark size={markSize} />
      {showWordmark && (
        <span className="font-display text-[26px] leading-none tracking-[-0.01em] text-text-1">
          Abhyas
        </span>
      )}
    </span>
  );
}

