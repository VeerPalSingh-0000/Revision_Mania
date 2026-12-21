// src/Revision/ProblemDetailsModal.jsx
import React, { useState, useEffect } from "react";
import {
  Check,
  ExternalLink,
  Calendar,
  Trash2,
  Clock,
  NotebookPen,
} from "lucide-react";
import { Dialog } from "../ui/Dialog";
import { Button } from "../ui/Button";
import { Textarea } from "../ui/Input";
import { DifficultyBadge, PlatformBadge, StatusPill, RevisionBadge, TagChip } from "../ui/Badge";
import { RhythmDots } from "../ui/RhythmDots";
import { normalizeIntervals, formatInterval, getNextDueDate, getDueStatus } from "../lib/intervals";
import { formatDateTime, formatShortDate } from "../lib/dates";

export default function ProblemDetailsModal({
  problem,
  intervals,
  onClose,
  onSolve,
  onUpdateNotes,
  onDelete,
  onFilterTopic,
}) {
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notesValue, setNotesValue] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setNotesValue(problem?.notes || "");
    setIsEditingNotes(false);
    setSavedNotice(false);
  }, [problem]);

  if (!problem) return null;

  const norm = normalizeIntervals(intervals);
  const isLink = problem.problem?.startsWith("http");
  const isRevision = problem.isRevision || problem.originalProblemId;
  const nextDue = getNextDueDate(problem, norm);
  const status = getDueStatus(problem, norm);
  const solveCount = problem.solveCount || 0;

  const handleSaveNotes = async () => {
    const trimmed = notesValue.trim();
    setIsEditingNotes(false);
    if (trimmed !== (problem.notes || "").trim()) {
      await onUpdateNotes?.(problem.id, trimmed);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 1800);
    }
  };

  return (
    <Dialog
      isOpen={Boolean(problem)}
      onClose={onClose}
      size="lg"
      hideHeader={false}
      title={
        <div className="space-y-2.5 pr-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {isRevision && <RevisionBadge />}
            <DifficultyBadge difficulty={problem.difficulty} />
            <PlatformBadge platform={problem.platform} />
          </div>
          <div className="text-[20px] font-semibold text-text-1 leading-snug break-words">
            {isLink ? (
              <a
                href={problem.problem}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-accent hover:underline break-all"
              >
                <span>{problem.problem}</span>
                <ExternalLink className="h-4 w-4 shrink-0 text-text-3" />
              </a>
            ) : (
              problem.problem
            )}
          </div>
        </div>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Button
            variant="danger"
            leftIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => {
              onDelete?.(problem);
              onClose();
            }}
          >
            Delete
          </Button>
          <div className="flex items-center gap-2">
            {isLink && (
              <a
                href={problem.problem}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-1.5 rounded-[12px] border border-line bg-surface-2 px-4 text-[14px] font-medium text-text-1 hover:bg-surface-3 transition-colors"
              >
                Open <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <Button
              variant="success"
              leftIcon={<Check className="h-4 w-4 stroke-[2.5]" />}
              onClick={() => {
                onSolve?.(problem);
                onClose();
              }}
            >
              Solve again
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Progress Card */}
        <div className="rounded-[14px] border border-line bg-surface-2/60 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-text-3">
              Revision progress
            </span>
            <StatusPill variant={status.variant}>{status.label}</StatusPill>
          </div>
          <div className="overflow-x-auto pb-1">
            <RhythmDots
              count={solveCount}
              solveDates={problem.solveDates}
              intervals={norm}
              size="lg"
              showLabels
            />
          </div>
          <p className="text-[13px] text-text-3">
            {solveCount >= norm.length
              ? `All ${norm.length} reviews completed.`
              : `${Math.min(solveCount, norm.length)} of ${norm.length} reviews done · next interval is ${formatInterval(norm[Math.min(solveCount, norm.length - 1)].days)}.`}
          </p>
        </div>

        {/* Date Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-[12px] border border-line bg-surface-2/40 p-3.5 flex items-start gap-3">
            <div className="h-9 w-9 rounded-[10px] bg-success-soft text-success flex items-center justify-center shrink-0">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[12px] text-text-3">Last solved</p>
              <p className="text-[14px] font-medium text-text-1 mt-0.5">
                {formatDateTime(problem.date || problem.createdAt)}
              </p>
            </div>
          </div>

          <div className="rounded-[12px] border border-line bg-surface-2/40 p-3.5 flex items-start gap-3">
            <div className="h-9 w-9 rounded-[10px] bg-accent-soft text-accent flex items-center justify-center shrink-0">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[12px] text-text-3">Next review</p>
              <p className="text-[14px] font-medium text-text-1 mt-0.5">
                {nextDue ? formatShortDate(nextDue) : "Mastered"}
              </p>
            </div>
          </div>
        </div>

        {/* Tags */}
        {(problem.tags || []).length > 0 && (
          <div className="space-y-2">
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-text-3">
              Topics
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {problem.tags.map((tag) => (
                <TagChip
                  key={tag}
                  label={tag}
                  onClick={
                    onFilterTopic
                      ? () => {
                          onClose();
                          onFilterTopic(tag);
                        }
                      : undefined
                  }
                />
              ))}
            </div>
          </div>
        )}

        {/* Notes Editor with explicit Save/Cancel */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-text-3">
              <NotebookPen className="h-3.5 w-3.5" /> Notes / approach
            </h3>
            {savedNotice && (
              <span className="text-[12px] font-medium text-success">Saved</span>
            )}
          </div>

          {isEditingNotes ? (
            <div className="space-y-2">
              <Textarea
                autoFocus
                rows={4}
                value={notesValue}
                onChange={(e) => setNotesValue(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") handleSaveNotes();
                  if (e.key === "Escape") {
                    e.stopPropagation();
                    setNotesValue(problem.notes || "");
                    setIsEditingNotes(false);
                  }
                }}
                placeholder="Write your approach, key insight, or complexity…"
              />
              <div className="flex items-center justify-end gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setNotesValue(problem.notes || "");
                    setIsEditingNotes(false);
                  }}
                >
                  Cancel
                </Button>
                <Button size="sm" variant="primary" onClick={handleSaveNotes}>
                  Save notes
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditingNotes(true)}
              className="w-full text-left min-h-[56px] rounded-[10px] border border-line bg-surface-2/50 px-3.5 py-3 text-[14px] hover:border-line-strong transition-colors cursor-pointer"
            >
              {notesValue ? (
                <p className="text-text-2 whitespace-pre-wrap leading-relaxed">{notesValue}</p>
              ) : (
                <p className="text-text-4 italic">Click to add notes or key insights…</p>
              )}
            </button>
          )}
        </div>
      </div>
    </Dialog>
  );
}
