// src/Revision/AllProblemsTable.jsx
import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  LayoutList,
  LayoutGrid,
  Check,
  Trash2,
  Plus,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { DifficultyBadge, PlatformBadge, StatusPill, TagChip } from "../ui/Badge";
import { RhythmDots } from "../ui/RhythmDots";
import { Checkbox } from "../ui/Checkbox";
import { EmptyState, CardsIllustration, SearchIllustration } from "../ui/EmptyState";
import { normalizeIntervals, getNextDueDate, getDueStatus } from "../lib/intervals";
import { formatRelativeDate, formatFullDate } from "../lib/dates";
import { PLATFORM_OPTIONS } from "./constants";

const SORT_OPTIONS = [
  { value: "added-desc", label: "Newest added" },
  { value: "added-asc", label: "Oldest added" },
  { value: "due-asc", label: "Next due soonest" },
  { value: "difficulty-asc", label: "Difficulty (Easy → Hard)" },
  { value: "difficulty-desc", label: "Difficulty (Hard → Easy)" },
  { value: "name-asc", label: "Name (A → Z)" },
  { value: "solves-desc", label: "Most solved" },
];

export default function AllProblemsTable({
  problems,
  intervals,
  initialTopic = "all",
  onSolve,
  onDelete,
  onBulkDelete,
  onBulkUpdate,
  onOpenDetails,
  onAddProblem,
  onOpenAIImport,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState(initialTopic);
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("added-desc");
  const [layoutMode, setLayoutMode] = useState("table"); // table | grid
  const [showFilters, setShowFilters] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());

  const norm = useMemo(() => normalizeIntervals(intervals), [intervals]);

  // Unique topics ranked by count
  const allTopics = useMemo(() => {
    const counts = new Map();
    problems.forEach((p) => {
      (p.tags || []).forEach((t) => {
        const clean = t?.trim();
        if (!clean) return;
        const existing = Array.from(counts.keys()).find((k) => k.toLowerCase() === clean.toLowerCase());
        const key = existing || clean;
        counts.set(key, (counts.get(key) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [problems]);

  const filtered = useMemo(() => {
    let list = problems.map((p, idx) => ({ ...p, _seq: idx + 1 }));

    if (selectedTopic !== "all") {
      const target = selectedTopic.toLowerCase();
      list = list.filter((p) => (p.tags || []).some((t) => t.toLowerCase() === target));
    }
    if (difficultyFilter !== "all") {
      list = list.filter((p) => (p.difficulty || "").toLowerCase() === difficultyFilter);
    }
    if (platformFilter !== "all") {
      list = list.filter((p) => (p.platform || "").toLowerCase() === platformFilter.toLowerCase());
    }
    if (statusFilter !== "all") {
      list = list.filter((p) => {
        const s = getDueStatus(p, norm);
        if (statusFilter === "due") return s.key === "overdue" || s.key === "today";
        return s.key === statusFilter;
      });
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.problem.toLowerCase().includes(q) ||
          (p.platform || "").toLowerCase().includes(q) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q)),
      );
    }

    const diffRank = { easy: 1, medium: 2, hard: 3 };
    list.sort((a, b) => {
      switch (sortBy) {
        case "added-asc": {
          const da = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0);
          const db = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0);
          return da - db;
        }
        case "added-desc": {
          const da = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0);
          const db = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0);
          return db - da;
        }
        case "due-asc": {
          const da = getNextDueDate(a, norm)?.getTime() ?? Infinity;
          const db = getNextDueDate(b, norm)?.getTime() ?? Infinity;
          return da - db;
        }
        case "difficulty-asc":
          return (diffRank[(a.difficulty || "").toLowerCase()] || 99) - (diffRank[(b.difficulty || "").toLowerCase()] || 99);
        case "difficulty-desc":
          return (diffRank[(b.difficulty || "").toLowerCase()] || 99) - (diffRank[(a.difficulty || "").toLowerCase()] || 99);
        case "name-asc":
          return a.problem.localeCompare(b.problem);
        case "solves-desc":
          return (b.solveCount || 0) - (a.solveCount || 0);
        default:
          return 0;
      }
    });

    return list;
  }, [problems, selectedTopic, difficultyFilter, platformFilter, statusFilter, searchQuery, sortBy, norm]);

  const activeFilterCount =
    (selectedTopic !== "all" ? 1 : 0) +
    (difficultyFilter !== "all" ? 1 : 0) +
    (platformFilter !== "all" ? 1 : 0) +
    (statusFilter !== "all" ? 1 : 0);

  const hasAnyFilter = activeFilterCount > 0 || searchQuery.trim().length > 0;

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedTopic("all");
    setDifficultyFilter("all");
    setPlatformFilter("all");
    setStatusFilter("all");
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allSelected = filtered.length > 0 && filtered.every((p) => selectedIds.has(p.id));
  const toggleAll = () => {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(filtered.map((p) => p.id)));
  };

  if (problems.length === 0) {
    return (
      <EmptyState
        illustration={<CardsIllustration />}
        title="Your library starts here."
        description="Every problem you add or import will live here, ready to search, filter, and review."
        actions={
          <>
            <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />} onClick={onAddProblem}>
              Add a problem
            </Button>
            <Button variant="soft-accent" leftIcon={<Sparkles className="h-4 w-4" />} onClick={onOpenAIImport}>
              Import with AI
            </Button>
          </>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="rounded-[16px] border border-line bg-surface-1 p-3.5 space-y-3 shadow-[var(--shadow-1)]">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          <div className="flex-1">
            <Input
              id="library-search"
              placeholder="Search problems, platforms, tags…"
              leftIcon={<Search className="h-4 w-4" />}
              rightIcon={
                searchQuery ? (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery("")}
                    className="p-0.5 hover:text-text-1 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant={showFilters || activeFilterCount > 0 ? "soft-accent" : "secondary"}
              leftIcon={<SlidersHorizontal className="h-4 w-4" />}
              onClick={() => setShowFilters((s) => !s)}
            >
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-1 rounded-full bg-accent text-accent-fg px-1.5 font-mono text-[11px] leading-4">
                  {activeFilterCount}
                </span>
              )}
            </Button>

            <Select
              options={SORT_OPTIONS}
              value={sortBy}
              onChange={setSortBy}
              ariaLabel="Sort problems"
              className="w-[190px]"
            />

            <div className="hidden md:inline-flex items-center rounded-[10px] border border-line bg-surface-2 p-1">
              <button
                type="button"
                aria-label="Table view"
                aria-pressed={layoutMode === "table"}
                onClick={() => setLayoutMode("table")}
                className={`p-1.5 rounded-[7px] cursor-pointer ${layoutMode === "table" ? "bg-surface-1 text-text-1 shadow-[var(--shadow-1)]" : "text-text-3 hover:text-text-1"}`}
              >
                <LayoutList className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={layoutMode === "grid"}
                onClick={() => setLayoutMode("grid")}
                className={`p-1.5 rounded-[7px] cursor-pointer ${layoutMode === "grid" ? "bg-surface-1 text-text-1 shadow-[var(--shadow-1)]" : "text-text-3 hover:text-text-1"}`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Filter Row */}
        <AnimatePresence initial={false}>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2.5 border-t border-line-subtle">
                <Select
                  ariaLabel="Filter by difficulty"
                  value={difficultyFilter}
                  onChange={setDifficultyFilter}
                  options={[
                    { value: "all", label: "All difficulties" },
                    { value: "easy", label: "Easy" },
                    { value: "medium", label: "Medium" },
                    { value: "hard", label: "Hard" },
                  ]}
                />
                <Select
                  ariaLabel="Filter by platform"
                  value={platformFilter}
                  onChange={setPlatformFilter}
                  options={[
                    { value: "all", label: "All platforms" },
                    ...PLATFORM_OPTIONS.map((p) => ({ value: p, label: p })),
                  ]}
                />
                <Select
                  ariaLabel="Filter by status"
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={[
                    { value: "all", label: "All statuses" },
                    { value: "due", label: "Due / Overdue" },
                    { value: "upcoming", label: "Upcoming" },
                    { value: "mastered", label: "Mastered" },
                  ]}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Topic Pill Rail */}
        {allTopics.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar mask-edge-r">
            <button
              type="button"
              onClick={() => setSelectedTopic("all")}
              className={[
                "inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0",
                selectedTopic === "all"
                  ? "bg-accent-soft text-accent border-accent-line"
                  : "bg-surface-2 text-text-3 border-line hover:text-text-1 hover:border-line-strong",
              ].join(" ")}
            >
              All <span className="font-mono text-[11px] opacity-80">{problems.length}</span>
            </button>
            {allTopics.map((topic) => {
              const active = selectedTopic.toLowerCase() === topic.name.toLowerCase();
              return (
                <button
                  key={topic.name}
                  type="button"
                  onClick={() => setSelectedTopic(topic.name)}
                  className={[
                    "inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0",
                    active
                      ? "bg-accent-soft text-accent border-accent-line"
                      : "bg-surface-2 text-text-3 border-line hover:text-text-1 hover:border-line-strong",
                  ].join(" ")}
                >
                  {topic.name} <span className="font-mono text-[11px] opacity-80">{topic.count}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Filter Summary */}
      {hasAnyFilter && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[12px] text-text-3" aria-live="polite">
          <span>
            Showing <strong className="text-text-1 tabular-nums">{filtered.length}</strong> of{" "}
            <span className="tabular-nums">{problems.length}</span>
          </span>
          <button
            type="button"
            onClick={clearFilters}
            className="text-accent font-medium hover:underline cursor-pointer"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Results */}
      {filtered.length === 0 ? (
        <EmptyState
          illustration={<SearchIllustration />}
          title={searchQuery ? `No matches for "${searchQuery}".` : "No matching problems."}
          description="Try adjusting your search or clearing one of your active filters."
          actions={
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          {/* Table (desktop when table mode) */}
          {layoutMode === "table" && (
            <div className="hidden md:block rounded-[16px] border border-line bg-surface-1 overflow-hidden shadow-[var(--shadow-1)]">
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse">
                  <thead className="bg-surface-2/70 border-b border-line">
                    <tr className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-3">
                      <th className="w-10 py-3 pl-4 pr-2 text-left">
                        <Checkbox
                          checked={allSelected}
                          indeterminate={selectedIds.size > 0 && !allSelected}
                          onChange={toggleAll}
                          ariaLabel="Select all problems"
                        />
                      </th>
                      <th className="w-14 py-3 px-2 text-left">#</th>
                      <th className="py-3 px-3 text-left">Problem</th>
                      <th className="py-3 px-3 text-left">Difficulty</th>
                      <th className="py-3 px-3 text-left">Added</th>
                      <th className="py-3 px-3 text-left">Progress</th>
                      <th className="py-3 px-3 text-left">Next due</th>
                      <th className="py-3 pl-2 pr-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line-subtle">
                    {filtered.map((p) => {
                      const status = getDueStatus(p, norm);
                      const isSel = selectedIds.has(p.id);
                      return (
                        <tr
                          key={p.id}
                          onClick={() => onOpenDetails(p)}
                          className={`transition-colors cursor-pointer ${isSel ? "bg-accent-soft/60" : "hover:bg-surface-2/70"}`}
                        >
                          <td className="py-3 pl-4 pr-2">
                            <Checkbox
                              checked={isSel}
                              onChange={() => toggleSelect(p.id)}
                              ariaLabel={`Select ${p.problem}`}
                            />
                          </td>
                          <td className="py-3 px-2 font-mono text-[12px] text-text-4 tabular-nums">
                            {String(p._seq).padStart(3, "0")}
                          </td>
                          <td className="py-3 px-3 min-w-[220px]">
                            <div className="text-[14px] font-semibold text-text-1 leading-snug">
                              {p.problem}
                            </div>
                            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                              <PlatformBadge platform={p.platform} />
                              {(p.tags || []).slice(0, 2).map((t) => (
                                <span key={t} className="text-[12px] text-text-3">#{t}</span>
                              ))}
                              {(p.tags || []).length > 2 && (
                                <span className="text-[11px] text-text-4">+{p.tags.length - 2}</span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <DifficultyBadge difficulty={p.difficulty} />
                          </td>
                          <td
                            className="py-3 px-3 text-[13px] text-text-3 whitespace-nowrap"
                            title={formatFullDate(p.createdAt)}
                          >
                            {formatRelativeDate(p.createdAt)}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <RhythmDots count={p.solveCount} solveDates={p.solveDates} intervals={norm} size="sm" />
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <StatusPill variant={status.variant}>{status.label}</StatusPill>
                          </td>
                          <td className="py-3 pl-2 pr-4 whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                aria-label={`Solve ${p.problem}`}
                                onClick={() => onSolve(p)}
                              >
                                <Check className="h-3.5 w-3.5 text-success" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                aria-label={`Delete ${p.problem}`}
                                onClick={() => onDelete(p)}
                              >
                                <Trash2 className="h-3.5 w-3.5 text-text-3 hover:text-danger" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Grid / Mobile Card List */}
          <div className={layoutMode === "table" ? "grid md:hidden grid-cols-1 gap-3" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"}>
            {filtered.map((p) => {
              const status = getDueStatus(p, norm);
              return (
                <div
                  key={p.id}
                  onClick={() => onOpenDetails(p)}
                  className="rounded-[16px] border border-line bg-surface-1 p-4 space-y-3 shadow-[var(--shadow-1)] hover:border-line-strong transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <DifficultyBadge difficulty={p.difficulty} />
                    <StatusPill variant={status.variant}>{status.label}</StatusPill>
                  </div>
                  <h3 className="text-[15px] font-semibold text-text-1 leading-snug line-clamp-2">
                    {p.problem}
                  </h3>
                  <div className="flex items-center justify-between gap-2">
                    <PlatformBadge platform={p.platform} />
                    <RhythmDots count={p.solveCount} solveDates={p.solveDates} intervals={norm} size="sm" />
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-line-subtle">
                    <div className="flex gap-1 overflow-hidden">
                      {(p.tags || []).slice(0, 2).map((t) => (
                        <TagChip key={t} label={t} />
                      ))}
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete ${p.problem}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(p);
                      }}
                      className="p-1.5 rounded-[8px] text-text-3 hover:text-danger hover:bg-danger-soft cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Floating Bulk Action Bar */}
      <AnimatePresence>
        {selectedIds.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 rounded-full border border-line-strong bg-surface-1 px-4 py-2 shadow-[var(--shadow-3)]"
          >
            <span className="text-[13px] font-medium text-text-1 tabular-nums">
              {selectedIds.size} selected
            </span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                onBulkUpdate?.(Array.from(selectedIds), { difficulty: "medium" });
                setSelectedIds(new Set());
              }}
            >
              Set Medium
            </Button>
            <Button
              size="sm"
              variant="danger"
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => {
                onBulkDelete?.(Array.from(selectedIds));
                setSelectedIds(new Set());
              }}
            >
              Delete
            </Button>
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              aria-label="Clear selection"
              className="p-1 text-text-3 hover:text-text-1 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
