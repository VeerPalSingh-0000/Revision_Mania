// src/Revision/RevisionList.jsx
import React, { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  ExternalLink,
  MoreHorizontal,
  Clock,
  Trash2,
  Eye,
  Plus,
  Library,
  Sparkles,
  Flame,
} from "lucide-react";
import { Button } from "../ui/Button";
import { DifficultyBadge, PlatformBadge, StatusPill, TagChip } from "../ui/Badge";
import { RhythmDots } from "../ui/RhythmDots";
import { EmptyState, TrayIllustration, CardsIllustration } from "../ui/EmptyState";
import { ConfettiBurst } from "../ui/Confetti";
import { ActivityHeatmap } from "./ActivityHeatmap";
import {
  normalizeIntervals,
  formatInterval,
  getNextDueDate,
  getDaysUntil,
  getDueStatus,
  isDue,
} from "../lib/intervals";
import { formatShortDate } from "../lib/dates";
import { computeStreaks } from "../lib/streaks";

function CardMenu({ problem, isLink, onView, onSnooze, onDelete }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label="Problem actions"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-text-3 hover:bg-surface-3 hover:text-text-1 transition-colors cursor-pointer"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.12 }}
            className="absolute right-0 z-30 mt-1 w-44 rounded-[12px] border border-line bg-surface-1 p-1 shadow-[var(--shadow-2)]"
          >
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onView(problem);
              }}
              className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-[13px] text-text-2 hover:bg-surface-2 hover:text-text-1 cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" /> View details
            </button>
            {isLink && (
              <a
                href={problem.problem}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-[13px] text-text-2 hover:bg-surface-2 hover:text-text-1"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Open link
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onSnooze(problem, 1);
              }}
              className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-[13px] text-text-2 hover:bg-surface-2 hover:text-text-1 cursor-pointer"
            >
              <Clock className="h-3.5 w-3.5" /> Snooze 1 day
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onSnooze(problem, 3);
              }}
              className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-[13px] text-text-2 hover:bg-surface-2 hover:text-text-1 cursor-pointer"
            >
              <Clock className="h-3.5 w-3.5" /> Snooze 3 days
            </button>
            <div className="my-1 h-px bg-line-subtle" />
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onDelete(problem);
              }}
              className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-[13px] text-danger hover:bg-danger-soft cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function RevisionCard({ problem, intervals, onSolve, onSnooze, onDelete, onOpenDetails }) {
  const isLink = problem.problem?.startsWith("http");
  const status = getDueStatus(problem, intervals);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 36, scale: 0.97, transition: { duration: 0.2 } }}
      className="group rounded-[16px] border border-line bg-surface-1 p-4 sm:p-5 shadow-[var(--shadow-1)] transition-all duration-150 hover:border-line-strong hover:shadow-[var(--shadow-2)] cursor-pointer"
      onClick={() => onOpenDetails(problem)}
    >
      <div className="flex flex-col gap-3">
        {/* Row 1: badges + due status + menu */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            <DifficultyBadge difficulty={problem.difficulty} />
            <PlatformBadge platform={problem.platform} />
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <StatusPill variant={status.variant}>{status.label}</StatusPill>
            <CardMenu
              problem={problem}
              isLink={isLink}
              onView={onOpenDetails}
              onSnooze={onSnooze}
              onDelete={onDelete}
            />
          </div>
        </div>

        {/* Row 2: title */}
        <h3 className="text-[15px] font-semibold text-text-1 leading-snug break-words">
          {isLink ? (
            <a
              href={problem.problem}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 hover:text-accent hover:underline break-all"
            >
              <span>{problem.problem}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-text-3" />
            </a>
          ) : (
            problem.problem
          )}
        </h3>

        {/* Row 3: progress dots */}
        <RhythmDots
          count={problem.solveCount}
          solveDates={problem.solveDates}
          intervals={intervals}
        />

        {/* Row 4: tags + ALWAYS visible Solve button */}
        <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {(problem.tags || []).slice(0, 3).map((tag) => (
              <TagChip key={tag} label={tag} />
            ))}
            {(problem.tags || []).length > 3 && (
              <span className="text-[12px] text-text-3 font-medium">
                +{problem.tags.length - 3} more
              </span>
            )}
          </div>

          <Button
            size="sm"
            variant="success"
            leftIcon={<Check className="h-3.5 w-3.5 stroke-[2.5]" />}
            onClick={(e) => {
              e.stopPropagation();
              onSolve(problem);
            }}
            aria-label={`Mark ${problem.problem} as solved`}
          >
            Solve
          </Button>
        </div>
      </div>
    </motion.li>
  );
}

export default function RevisionList({
  problems,
  intervals,
  onSolve,
  onSnooze,
  onDelete,
  onOpenDetails,
  onAddProblem,
  onOpenAIImport,
  onGoToLibrary,
}) {
  const [groupBy, setGroupBy] = useState("interval"); // interval | difficulty | platform
  const [confetti, setConfetti] = useState(false);
  const norm = useMemo(() => normalizeIntervals(intervals), [intervals]);

  const dueProblems = useMemo(
    () => problems.filter((p) => isDue(p, norm)),
    [problems, norm],
  );

  const prevDueRef = useRef(dueProblems.length);
  useEffect(() => {
    if (prevDueRef.current > 0 && dueProblems.length === 0 && problems.length > 0) {
      setConfetti(true);
      const t = setTimeout(() => setConfetti(false), 1100);
      return () => clearTimeout(t);
    }
    prevDueRef.current = dueProblems.length;
  }, [dueProblems.length, problems.length]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const p of dueProblems) {
      let key;
      let order = 0;
      let hasOverdue = getDaysUntil(getNextDueDate(p, norm)) < 0;

      if (groupBy === "difficulty") {
        const d = (p.difficulty || "unset").toLowerCase();
        key = d === "easy" ? "Easy" : d === "medium" ? "Medium" : d === "hard" ? "Hard" : "Unset";
        order = d === "easy" ? 1 : d === "medium" ? 2 : d === "hard" ? 3 : 4;
      } else if (groupBy === "platform") {
        key = p.platform || "Other";
        order = key.charCodeAt(0);
      } else {
        const stepIdx = Math.min(p.solveCount || 0, norm.length - 1);
        const days = norm[stepIdx].days;
        key = `${formatInterval(days)} review`;
        order = days;
      }

      if (!map.has(key)) map.set(key, { key, order, hasOverdue: false, items: [] });
      const entry = map.get(key);
      entry.items.push(p);
      if (hasOverdue) entry.hasOverdue = true;
    }

    return Array.from(map.values())
      .sort((a, b) => a.order - b.order)
      .map((g) => ({
        ...g,
        items: g.items.sort((a, b) => {
          const da = getDaysUntil(getNextDueDate(a, norm)) ?? 0;
          const db = getDaysUntil(getNextDueDate(b, norm)) ?? 0;
          return da - db;
        }),
      }));
  }, [dueProblems, groupBy, norm]);

  const upNext = useMemo(() => {
    return problems
      .filter((p) => !isDue(p, norm) && getNextDueDate(p, norm))
      .map((p) => ({ problem: p, due: getNextDueDate(p, norm), days: getDaysUntil(getNextDueDate(p, norm)) }))
      .sort((a, b) => a.days - b.days)
      .slice(0, 5);
  }, [problems, norm]);

  const streaks = useMemo(() => computeStreaks(problems), [problems]);
  const estMinutes = dueProblems.length * 4;

  // First-run onboarding when user has 0 problems
  if (problems.length === 0) {
    return (
      <EmptyState
        illustration={<CardsIllustration />}
        title="Your practice starts here."
        description="Log your first coding problem and Abhyas will schedule your reviews right before you'd forget it."
        actions={
          <>
            <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />} onClick={onAddProblem}>
              Add your first problem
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
    <>
      <ConfettiBurst active={confetti} />
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Main Column */}
        <div className="xl:col-span-8 space-y-6">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-semibold text-text-1 tabular-nums">
                {dueProblems.length === 0
                  ? "Nothing due right now"
                  : `${dueProblems.length} ${dueProblems.length === 1 ? "problem" : "problems"} to revise`}
              </h2>
              {dueProblems.length > 0 && (
                <p className="text-[12px] text-text-3 mt-0.5 tabular-nums">
                  About {estMinutes} min estimate
                </p>
              )}
            </div>

            {dueProblems.length > 0 && (
              <div className="flex items-center gap-1 rounded-[10px] border border-line bg-surface-2 p-1 text-[12px]">
                {[
                  { id: "interval", label: "Interval" },
                  { id: "difficulty", label: "Difficulty" },
                  { id: "platform", label: "Platform" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGroupBy(opt.id)}
                    className={[
                      "px-2.5 py-1 rounded-[7px] font-medium transition-colors cursor-pointer",
                      groupBy === opt.id
                        ? "bg-surface-1 text-text-1 shadow-[var(--shadow-1)]"
                        : "text-text-3 hover:text-text-2",
                    ].join(" ")}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {dueProblems.length === 0 ? (
            <EmptyState
              illustration={<TrayIllustration />}
              title="You're all caught up."
              description={
                upNext[0]
                  ? `Nothing due today. Next up: "${upNext[0].problem.problem}" in ${upNext[0].days} ${upNext[0].days === 1 ? "day" : "days"}.`
                  : "Nothing due today. Add new problems as you solve them to keep the rhythm going."
              }
              actions={
                <>
                  <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />} onClick={onAddProblem}>
                    Add a problem
                  </Button>
                  <Button variant="secondary" leftIcon={<Library className="h-4 w-4" />} onClick={onGoToLibrary}>
                    Browse Library
                  </Button>
                </>
              }
            />
          ) : (
            <div className="space-y-6">
              {grouped.map((group) => (
                <section key={group.key} className="space-y-3">
                  <div className="flex items-center gap-2.5 pb-1">
                    {group.hasOverdue && (
                      <span className="h-2 w-2 rounded-full bg-danger shrink-0" title="Contains overdue problems" />
                    )}
                    <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-text-2">
                      {group.key}
                    </h3>
                    <span className="rounded-full bg-surface-3 px-2 py-0.5 font-mono text-[11px] text-text-3 tabular-nums">
                      {group.items.length}
                    </span>
                    <div className="flex-1 h-px bg-line-subtle" />
                  </div>
                  <ul className="space-y-3">
                    <AnimatePresence mode="popLayout">
                      {group.items.map((p) => (
                        <RevisionCard
                          key={p.id}
                          problem={p}
                          intervals={norm}
                          onSolve={onSolve}
                          onSnooze={onSnooze}
                          onDelete={onDelete}
                          onOpenDetails={onOpenDetails}
                        />
                      ))}
                    </AnimatePresence>
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>

        {/* Right Rail */}
        <aside className="xl:col-span-4 space-y-4">
          {/* Streak + Heatmap */}
          <div className="rounded-[16px] border border-line bg-surface-1 p-4 space-y-4 shadow-[var(--shadow-1)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-warning-soft text-warning">
                  <Flame className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[12px] text-text-3 leading-none">Current streak</p>
                  <p className="text-[18px] font-semibold text-text-1 tabular-nums leading-tight mt-0.5">
                    {streaks.current} {streaks.current === 1 ? "day" : "days"}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-text-4 uppercase tracking-[0.06em]">Longest</p>
                <p className="font-mono text-[13px] font-medium text-text-2 tabular-nums">
                  {streaks.longest}d
                </p>
              </div>
            </div>
            <ActivityHeatmap problems={problems} weeks={12} />
          </div>

          {/* Up Next */}
          <div className="rounded-[16px] border border-line bg-surface-1 p-4 space-y-3 shadow-[var(--shadow-1)]">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-text-3">
              Up next
            </h3>
            {upNext.length === 0 ? (
              <p className="text-[13px] text-text-4">No upcoming reviews scheduled yet.</p>
            ) : (
              <ul className="space-y-2">
                {upNext.map(({ problem, due, days }) => (
                  <li key={problem.id}>
                    <button
                      type="button"
                      onClick={() => onOpenDetails(problem)}
                      className="flex w-full items-center justify-between gap-2 rounded-[10px] px-2.5 py-2 text-left hover:bg-surface-2 transition-colors cursor-pointer"
                    >
                      <span className="truncate text-[13px] font-medium text-text-1">
                        {problem.problem}
                      </span>
                      <span className="font-mono text-[11px] text-text-3 whitespace-nowrap shrink-0 tabular-nums">
                        {days === 1 ? "Tomorrow" : formatShortDate(due)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
