// src/ui/Badge.jsx
import React from "react";
import { Repeat } from "lucide-react";

const DIFF_STYLES = {
  easy: {
    label: "Easy",
    dot: "bg-success",
    wrap: "bg-success-soft text-success border-success-line",
  },
  medium: {
    label: "Medium",
    dot: "bg-warning",
    wrap: "bg-warning-soft text-warning border-warning-line",
  },
  hard: {
    label: "Hard",
    dot: "bg-danger",
    wrap: "bg-danger-soft text-danger border-danger-line",
  },
};

export function DifficultyBadge({ difficulty, className = "" }) {
  if (!difficulty) return null;
  const key = String(difficulty).toLowerCase();
  const s = DIFF_STYLES[key];
  if (!s) return null;
  return (
    <span
      className={`inline-flex h-[22px] items-center gap-1.5 rounded-full border px-2 text-[12px] font-medium leading-none whitespace-nowrap ${s.wrap} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}

const PLATFORM_MONOGRAMS = {
  leetcode: "LC",
  geeksforgeeks: "GFG",
  codeforces: "CF",
  hackerrank: "HR",
  codechef: "CC",
  atcoder: "AC",
  interviewbit: "IB",
  pramp: "PR",
  other: "•",
};

export function PlatformBadge({ platform, className = "" }) {
  if (!platform) return null;
  const key = String(platform).toLowerCase();
  const mono = PLATFORM_MONOGRAMS[key] || platform.slice(0, 2).toUpperCase();
  return (
    <span
      className={`inline-flex h-[22px] items-center gap-1.5 rounded-[6px] bg-surface-3 border border-line-subtle px-2 text-[12px] font-medium text-text-2 leading-none whitespace-nowrap ${className}`}
    >
      <span className="font-mono text-[10px] font-semibold text-text-3">{mono}</span>
      <span>{platform}</span>
    </span>
  );
}

const STATUS_STYLES = {
  success: "bg-success-soft text-success border-success-line",
  warning: "bg-warning-soft text-warning border-warning-line",
  danger: "bg-danger-soft text-danger border-danger-line",
  info: "bg-info-soft text-info border-info-line",
  accent: "bg-accent-soft text-accent border-accent-line",
  neutral: "bg-surface-3 text-text-3 border-line-subtle",
};

export function StatusPill({ variant = "neutral", children, className = "" }) {
  return (
    <span
      className={`inline-flex h-[22px] items-center gap-1 rounded-full border px-2 text-[12px] font-medium leading-none whitespace-nowrap ${STATUS_STYLES[variant] || STATUS_STYLES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

export function RevisionBadge({ className = "" }) {
  return (
    <StatusPill variant="info" className={className}>
      <Repeat className="h-3 w-3" />
      <span>Revision</span>
    </StatusPill>
  );
}

export function TagChip({ label, active = false, onClick, onRemove, className = "" }) {
  const Tag = onClick ? "button" : "span";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={[
        "inline-flex h-6 items-center gap-1 rounded-[6px] px-2 text-[12px] font-medium transition-colors whitespace-nowrap",
        active
          ? "bg-accent-soft text-accent border border-accent-line"
          : "bg-surface-3 text-text-2 border border-transparent hover:border-line",
        onClick ? "cursor-pointer" : "",
        className,
      ].join(" ")}
    >
      <span className="text-text-4">#</span>
      <span>{label}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          aria-label={`Remove ${label} tag`}
          className="ml-0.5 text-text-3 hover:text-danger transition-colors cursor-pointer"
        >
          ×
        </button>
      )}
    </Tag>
  );
}

