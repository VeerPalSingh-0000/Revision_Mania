// src/ui/Skeleton.jsx
import React from "react";

export function Skeleton({ className = "" }) {
  return <div className={`abhyas-skeleton rounded-[8px] ${className}`} aria-hidden="true" />;
}

export function CardSkeleton() {
  return (
    <div className="rounded-[16px] border border-line bg-surface-1 p-4 space-y-3" aria-hidden="true">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20" />
        </div>
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-3 w-36" />
      <div className="flex items-center justify-between pt-1">
        <div className="flex gap-1.5">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-6 w-14" />
        </div>
        <Skeleton className="h-8 w-20 rounded-[8px]" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 6 }) {
  return (
    <div className="rounded-[16px] border border-line bg-surface-1 overflow-hidden" aria-hidden="true">
      <div className="divide-y divide-line-subtle">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-3.5">
            <Skeleton className="h-4 w-4 rounded-[4px]" />
            <Skeleton className="h-4 w-8" />
            <Skeleton className="h-4 flex-1 max-w-xs" />
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-4 w-20 hidden md:block" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}

