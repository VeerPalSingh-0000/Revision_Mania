// src/Revision/AIImport/ProblemCard.jsx
import React, { useState } from "react";
import { Trash2, Plus, Repeat } from "lucide-react";
import { Checkbox } from "../../ui/Checkbox";
import { TagChip, StatusPill } from "../../ui/Badge";
import { DIFFICULTY_OPTIONS, PLATFORM_OPTIONS, COMMON_TAGS } from "../constants";

export default function ProblemCard({
  item,
  index,
  isSelected,
  onToggleSelect,
  onChange,
  onDelete,
  isExisting,
}) {
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [tagSearch, setTagSearch] = useState("");
  const [showNotes, setShowNotes] = useState(Boolean(item.notes));

  const suggestions = COMMON_TAGS.filter(
    (t) =>
      t.toLowerCase().includes(tagSearch.toLowerCase().trim()) &&
      !(item.tags || []).includes(t),
  ).slice(0, 6);

  const addTag = (tag) => {
    const clean = (tag || "").trim();
    if (!clean) return;
    if (!(item.tags || []).includes(clean)) {
      onChange({ ...item, tags: [...(item.tags || []), clean] });
    }
    setTagSearch("");
    setIsAddingTag(false);
  };

  return (
    <div
      className={[
        "rounded-[14px] border p-3.5 transition-all",
        isSelected
          ? "border-accent-line bg-surface-1 border-l-[3px] border-l-accent"
          : "border-line bg-surface-2/40 opacity-70",
      ].join(" ")}
    >
      <div className="flex items-start gap-2.5">
        <div className="pt-1">
          <Checkbox
            checked={isSelected}
            onChange={onToggleSelect}
            ariaLabel={`Select ${item.problem || `problem ${index + 1}`}`}
          />
        </div>
        <span className="pt-1 font-mono text-[11px] text-text-4 w-6 shrink-0">
          #{index + 1}
        </span>

        <div className="flex-1 min-w-0 space-y-2.5">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={item.problem}
              onChange={(e) => onChange({ ...item, problem: e.target.value })}
              placeholder="Problem name or URL…"
              className="flex-1 min-w-0 h-8 rounded-[6px] border border-transparent bg-surface-2/60 px-2 text-[14px] font-semibold text-text-1 focus:border-accent focus:bg-surface-2 focus:outline-none"
            />
            {item.confidence && (
              <StatusPill
                variant={
                  item.confidence === "high"
                    ? "success"
                    : item.confidence === "low"
                    ? "danger"
                    : "warning"
                }
                className="hidden sm:inline-flex"
              >
                {item.confidence}
              </StatusPill>
            )}
            <button
              type="button"
              onClick={onDelete}
              aria-label="Remove problem"
              className="p-1.5 rounded-[6px] text-text-3 hover:text-danger hover:bg-danger-soft cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {isExisting && (
            <p className="inline-flex items-center gap-1.5 rounded-full border border-warning-line bg-warning-soft px-2.5 py-0.5 text-[11px] font-medium text-warning">
              <Repeat className="h-3 w-3" /> Already in library — will count as a new solve
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={item.platform || "LeetCode"}
              onChange={(e) => onChange({ ...item, platform: e.target.value })}
              aria-label="Platform"
              className="h-7 rounded-[6px] border border-line bg-surface-2 px-2 text-[12px] text-text-1 outline-none cursor-pointer"
            >
              {PLATFORM_OPTIONS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            <select
              value={item.difficulty || "medium"}
              onChange={(e) => onChange({ ...item, difficulty: e.target.value })}
              aria-label="Difficulty"
              className="h-7 rounded-[6px] border border-line bg-surface-2 px-2 text-[12px] text-text-1 outline-none cursor-pointer"
            >
              {DIFFICULTY_OPTIONS.map((d) => (
                <option key={d.key} value={d.value}>{d.label}</option>
              ))}
            </select>

            {(item.tags || []).map((t) => (
              <TagChip
                key={t}
                label={t}
                onRemove={() =>
                  onChange({ ...item, tags: item.tags.filter((x) => x !== t) })
                }
              />
            ))}

            {isAddingTag ? (
              <div className="relative">
                <input
                  type="text"
                  autoFocus
                  value={tagSearch}
                  onChange={(e) => setTagSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag(tagSearch);
                    } else if (e.key === "Escape") {
                      setIsAddingTag(false);
                    }
                  }}
                  onBlur={() => setTimeout(() => setIsAddingTag(false), 120)}
                  placeholder="Tag…"
                  className="h-6 w-28 rounded-[6px] border border-accent bg-surface-2 px-2 text-[12px] text-text-1 outline-none"
                />
                {tagSearch.trim() && suggestions.length > 0 && (
                  <div className="absolute left-0 top-full mt-1 z-[70] w-40 rounded-[8px] border border-line bg-surface-1 p-1 shadow-[var(--shadow-2)]">
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          addTag(s);
                        }}
                        className="w-full text-left px-2 py-1 text-[12px] text-text-2 hover:bg-accent-soft hover:text-accent rounded cursor-pointer"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAddingTag(true)}
                className="inline-flex h-6 items-center gap-1 rounded-[6px] border border-dashed border-line-strong px-2 text-[11px] text-text-3 hover:text-accent hover:border-accent-line cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Tag
              </button>
            )}
          </div>

          {showNotes ? (
            <textarea
              rows={2}
              value={item.notes || ""}
              onChange={(e) => onChange({ ...item, notes: e.target.value })}
              placeholder="Notes or key insight…"
              className="w-full rounded-[8px] border border-line bg-surface-2 px-2.5 py-1.5 text-[12px] text-text-2 placeholder:text-text-4 focus:border-accent focus:outline-none resize-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => setShowNotes(true)}
              className="inline-flex items-center gap-1 text-[12px] text-text-4 hover:text-accent cursor-pointer"
            >
              <Plus className="h-3 w-3" /> Add note
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
