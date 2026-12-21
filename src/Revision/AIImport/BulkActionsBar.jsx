// src/Revision/AIImport/BulkActionsBar.jsx
import React from "react";
import { Plus } from "lucide-react";
import { Checkbox } from "../../ui/Checkbox";
import { Button } from "../../ui/Button";
import { DIFFICULTY_OPTIONS, PLATFORM_OPTIONS } from "../constants";

export default function BulkActionsBar({
  totalCount,
  selectedCount,
  onToggleSelectAll,
  onBulkSetPlatform,
  onBulkSetDifficulty,
  onAddNewManualCard,
}) {
  const isAllSelected = totalCount > 0 && selectedCount === totalCount;
  const isIndeterminate = selectedCount > 0 && selectedCount < totalCount;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[12px] border border-line bg-surface-2/70 p-2.5 text-[12px]">
      <div className="flex items-center gap-2.5">
        <Checkbox
          checked={isAllSelected}
          indeterminate={isIndeterminate}
          onChange={onToggleSelectAll}
          ariaLabel={isAllSelected ? "Deselect all" : "Select all"}
        />
        <span className="font-medium text-text-2 tabular-nums">
          <strong className="text-text-1">{selectedCount}</strong> of {totalCount} selected
        </span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <select
          defaultValue=""
          disabled={selectedCount === 0}
          aria-label="Set platform for selected"
          onChange={(e) => {
            if (e.target.value) {
              onBulkSetPlatform(e.target.value);
              e.target.value = "";
            }
          }}
          className="h-8 rounded-[8px] border border-line bg-surface-1 px-2 text-[12px] text-text-1 outline-none disabled:opacity-40 cursor-pointer"
        >
          <option value="" disabled>Set platform…</option>
          {PLATFORM_OPTIONS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <select
          defaultValue=""
          disabled={selectedCount === 0}
          aria-label="Set difficulty for selected"
          onChange={(e) => {
            if (e.target.value) {
              onBulkSetDifficulty(e.target.value);
              e.target.value = "";
            }
          }}
          className="h-8 rounded-[8px] border border-line bg-surface-1 px-2 text-[12px] text-text-1 outline-none disabled:opacity-40 cursor-pointer"
        >
          <option value="" disabled>Set difficulty…</option>
          {DIFFICULTY_OPTIONS.map((d) => (
            <option key={d.key} value={d.value}>{d.label}</option>
          ))}
        </select>

        <Button
          size="sm"
          variant="secondary"
          leftIcon={<Plus className="h-3.5 w-3.5" />}
          onClick={onAddNewManualCard}
        >
          Add blank
        </Button>
      </div>
    </div>
  );
}
