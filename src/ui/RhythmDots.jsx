// src/ui/RhythmDots.jsx
import React from "react";
import { Check } from "lucide-react";
import { normalizeIntervals, formatInterval, formatIntervalShort } from "../lib/intervals";
import { formatShortDate } from "../lib/dates";

/**
 * Connected dots representing spaced-repetition steps.
 * Replaces SolveTracker with derived labels (fixes audit #5 & #6).
 */
export function RhythmDots({
  count = 0,
  solveDates = [],
  intervals,
  size = "md",
  showLabels = false,
  className = "",
}) {
  const norm = normalizeIntervals(intervals);
  const total = norm.length;
  const completedCount = Math.min(count || 0, total);

  const dotSize = size === "sm" ? 8 : size === "lg" ? 14 : 10;
  const lineWidth = size === "sm" ? 14 : size === "lg" ? 28 : 18;

  const ariaLabel = `${completedCount} of ${total} revisions complete`;

  return (
    <div
      className={`inline-flex items-center gap-2 ${className}`}
      role="img"
      aria-label={ariaLabel}
    >
      <div className="inline-flex items-start">
        {norm.map((step, i) => {
          const isDone = i < completedCount;
          const isCurrent = i === completedCount && completedCount < total;
          const solvedOn = solveDates?.[i] ? formatShortDate(solveDates[i]) : null;
          const title = `${formatInterval(step.days)}${solvedOn ? ` · solved ${solvedOn}` : isCurrent ? " · next" : ""}`;

          return (
            <React.Fragment key={i}>
              <div className="flex flex-col items-center gap-1" title={title}>
                <div
                  style={{ width: dotSize, height: dotSize }}
                  className={[
                    "rounded-full flex items-center justify-center transition-all duration-200 shrink-0",
                    isDone
                      ? "bg-success text-bg"
                      : isCurrent
                      ? "bg-surface-1 border-2 border-accent shadow-[0_0_0_3px_var(--accent-soft)]"
                      : "bg-transparent border-[1.5px] border-line-strong",
                  ].join(" ")}
                >
                  {isDone && size === "lg" && (
                    <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                  )}
                </div>
                {showLabels && (
                  <span className="font-mono text-[11px] leading-none text-text-3 whitespace-nowrap">
                    {formatIntervalShort(step.days)}
                  </span>
                )}
              </div>
              {i < total - 1 && (
                <div
                  style={{
                    width: lineWidth,
                    marginTop: Math.floor(dotSize / 2) - 1,
                  }}
                  className={`h-[2px] rounded-full transition-colors duration-200 ${
                    i < completedCount ? "bg-success" : "bg-line"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
      <span className="font-mono text-[12px] text-text-3 tabular-nums whitespace-nowrap">
        {completedCount}/{total}
      </span>
    </div>
  );
}

