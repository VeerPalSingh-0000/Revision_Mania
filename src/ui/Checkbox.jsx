// src/ui/Checkbox.jsx
import React from "react";
import { Check, Minus } from "lucide-react";

export function Checkbox({ checked, indeterminate = false, onChange, ariaLabel, className = "" }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : Boolean(checked)}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        onChange?.(!checked);
      }}
      className={[
        "inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-all cursor-pointer",
        checked || indeterminate
          ? "bg-accent-strong border-accent-strong text-accent-fg"
          : "bg-surface-2 border-line-strong hover:border-accent",
        className,
      ].join(" ")}
    >
      {indeterminate ? (
        <Minus className="h-3 w-3 stroke-[3]" />
      ) : checked ? (
        <Check className="h-3 w-3 stroke-[3]" />
      ) : null}
    </button>
  );
}

