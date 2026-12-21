// src/ui/EmptyState.jsx
import React from "react";

export function TrayIllustration() {
  return (
    <svg width="140" height="100" viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <rect x="28" y="34" width="104" height="62" rx="14" fill="var(--accent-soft)" stroke="var(--line-strong)" strokeWidth="1.5" />
      <path d="M28 66H56L64 78H96L104 66H132" stroke="var(--text-3)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="80" cy="46" r="16" fill="var(--surface-1)" stroke="var(--success)" strokeWidth="1.5" />
      <path d="M73 46L78 51L88 41" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CardsIllustration() {
  return (
    <svg width="140" height="100" viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <rect x="34" y="24" width="92" height="58" rx="10" fill="var(--surface-2)" stroke="var(--line)" strokeWidth="1.5" transform="rotate(-4 34 24)" />
      <rect x="36" y="36" width="92" height="58" rx="10" fill="var(--surface-1)" stroke="var(--line-strong)" strokeWidth="1.5" />
      <line x1="52" y1="56" x2="96" y2="56" stroke="var(--text-3)" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="52" y1="68" x2="80" y2="68" stroke="var(--line-strong)" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="114" cy="82" r="14" fill="var(--accent-strong)" />
      <path d="M114 76V88M108 82H120" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function SearchIllustration() {
  return (
    <svg width="140" height="100" viewBox="0 0 160 120" fill="none" aria-hidden="true">
      <line x1="36" y1="42" x2="108" y2="42" stroke="var(--line-strong)" strokeWidth="2" strokeLinecap="round" />
      <line x1="36" y1="58" x2="92" y2="58" stroke="var(--line)" strokeWidth="2" strokeLinecap="round" />
      <line x1="36" y1="74" x2="76" y2="74" stroke="var(--line)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="104" cy="64" r="20" fill="var(--accent-soft)" stroke="var(--text-3)" strokeWidth="1.75" />
      <line x1="119" y1="79" x2="132" y2="92" stroke="var(--text-3)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function EmptyState({ illustration, title, description, actions, className = "" }) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center rounded-[20px] border border-line-subtle bg-surface-1/60 px-6 py-12 ${className}`}
    >
      {illustration && <div className="mb-3">{illustration}</div>}
      <h3 className="font-display text-[28px] leading-tight text-text-1">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-[14px] text-text-3 leading-relaxed text-pretty">
          {description}
        </p>
      )}
      {actions && <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">{actions}</div>}
    </div>
  );
}

