// src/Revision/ActivityHeatmap.jsx
import React, { useMemo } from "react";
import { buildHeatmapWeeks } from "../lib/streaks";

function cellBg(count, isFuture) {
  if (isFuture) return "bg-transparent";
  if (count === 0) return "bg-surface-3";
  if (count === 1) return "bg-accent/35";
  if (count === 2) return "bg-accent/60";
  if (count <= 4) return "bg-accent/85";
  return "bg-accent";
}

export function ActivityHeatmap({ problems = [], weeks = 12, className = "" }) {
  const grid = useMemo(() => buildHeatmapWeeks(problems, weeks), [problems, weeks]);

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex gap-[3px] overflow-x-auto pb-1 no-scrollbar" role="img" aria-label={`Activity heatmap for last ${weeks} weeks`}>
        {grid.map((col, wIdx) => (
          <div key={wIdx} className="flex flex-col gap-[3px]">
            {col.map((cell) => (
              <span
                key={cell.key}
                title={
                  cell.isFuture
                    ? ""
                    : `${cell.date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}: ${cell.count} ${cell.count === 1 ? "activity" : "activities"}`
                }
                className={`h-[11px] w-[11px] rounded-[2.5px] ${cellBg(cell.count, cell.isFuture)}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between text-[11px] text-text-4">
        <span>{weeks} weeks ago</span>
        <div className="flex items-center gap-1">
          <span>Less</span>
          <span className="h-2.5 w-2.5 rounded-[2px] bg-surface-3" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-accent/35" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-accent/65" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-accent" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

