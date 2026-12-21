// src/Revision/AIImport/ReviewScreen.jsx
import React, { useState } from "react";
import { ArrowLeft, Search, CheckCircle2 } from "lucide-react";
import { Button } from "../../ui/Button";
import { Input } from "../../ui/Input";
import ProblemCard from "./ProblemCard";
import BulkActionsBar from "./BulkActionsBar";

export default function ReviewScreen({
  problemsList,
  setProblemsList,
  selectedIndices,
  setSelectedIndices,
  existingCanonicalSet,
  onSave,
  onBack,
  isSaving,
}) {
  const [filterSearch, setFilterSearch] = useState("");
  const totalCount = problemsList.length;
  const selectedCount = selectedIndices.size;

  const toggleSelect = (idx) => {
    const next = new Set(selectedIndices);
    if (next.has(idx)) next.delete(idx);
    else next.add(idx);
    setSelectedIndices(next);
  };

  const toggleAll = () => {
    if (selectedIndices.size === totalCount) setSelectedIndices(new Set());
    else setSelectedIndices(new Set(problemsList.map((_, i) => i)));
  };

  const updateItem = (idx, updated) => {
    setProblemsList(problemsList.map((it, i) => (i === idx ? updated : it)));
  };

  const deleteItem = (idx) => {
    setProblemsList(problemsList.filter((_, i) => i !== idx));
    const next = new Set();
    selectedIndices.forEach((i) => {
      if (i < idx) next.add(i);
      else if (i > idx) next.add(i - 1);
    });
    setSelectedIndices(next);
  };

  const existingSelectedCount = Array.from(selectedIndices).filter((i) => {
    const p = problemsList[i];
    return p && existingCanonicalSet?.has((p.problem || "").toLowerCase().trim());
  }).length;
  const newSelectedCount = selectedCount - existingSelectedCount;

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button size="sm" variant="ghost" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />} onClick={onBack}>
          Back
        </Button>
        <div className="w-56">
          <Input
            placeholder="Filter extracted…"
            leftIcon={<Search className="h-3.5 w-3.5" />}
            value={filterSearch}
            onChange={(e) => setFilterSearch(e.target.value)}
            className="!h-8 text-[12px]"
          />
        </div>
      </div>

      <BulkActionsBar
        totalCount={totalCount}
        selectedCount={selectedCount}
        onToggleSelectAll={toggleAll}
        onBulkSetPlatform={(platform) =>
          setProblemsList(
            problemsList.map((it, i) => (selectedIndices.has(i) ? { ...it, platform } : it)),
          )
        }
        onBulkSetDifficulty={(difficulty) =>
          setProblemsList(
            problemsList.map((it, i) => (selectedIndices.has(i) ? { ...it, difficulty } : it)),
          )
        }
        onAddNewManualCard={() => {
          const updated = [
            ...problemsList,
            { problem: "", platform: "LeetCode", difficulty: "medium", tags: [], notes: "", confidence: "high" },
          ];
          setProblemsList(updated);
          const next = new Set(selectedIndices);
          next.add(updated.length - 1);
          setSelectedIndices(next);
        }}
      />

      <div className="max-h-[44vh] overflow-y-auto space-y-2.5 pr-1">
        {problemsList.map((item, idx) => {
          if (
            filterSearch.trim() &&
            !item.problem.toLowerCase().includes(filterSearch.trim().toLowerCase()) &&
            !(item.platform || "").toLowerCase().includes(filterSearch.trim().toLowerCase())
          ) {
            return null;
          }
          const isExisting = Boolean(
            existingCanonicalSet?.has((item.problem || "").toLowerCase().trim()),
          );
          return (
            <ProblemCard
              key={idx}
              item={item}
              index={idx}
              isSelected={selectedIndices.has(idx)}
              onToggleSelect={() => toggleSelect(idx)}
              onChange={(u) => updateItem(idx, u)}
              onDelete={() => deleteItem(idx)}
              isExisting={isExisting}
            />
          );
        })}
        {problemsList.length === 0 && (
          <p className="py-10 text-center text-[13px] text-text-4">
            No problems in this list. Go back or add a blank card.
          </p>
        )}
      </div>

      <div className="pt-3 border-t border-line-subtle flex flex-wrap items-center justify-between gap-3">
        <span className="text-[12px] text-text-3 tabular-nums">
          {newSelectedCount} new · {existingSelectedCount} existing will be updated
        </span>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={onBack} disabled={isSaving}>
            Cancel
          </Button>
          <Button
            variant="primary"
            isLoading={isSaving}
            disabled={selectedCount === 0}
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
            onClick={onSave}
          >
            Save {selectedCount} {selectedCount === 1 ? "problem" : "problems"}
          </Button>
        </div>
      </div>
    </div>
  );
}
