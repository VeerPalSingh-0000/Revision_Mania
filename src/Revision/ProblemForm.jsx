// src/Revision/ProblemForm.jsx
import React, { useState, useEffect, useMemo } from "react";
import { Sparkles, AlertCircle } from "lucide-react";
import { Dialog } from "../ui/Dialog";
import { Button } from "../ui/Button";
import { Field, Input, Textarea } from "../ui/Input";
import { Select } from "../ui/Select";
import { TagInput } from "../ui/TagInput";
import { PLATFORM_OPTIONS } from "./constants";
import { autoDetectProblemDetails } from "../ai/extractProblems";

function detectPlatformFromUrl(value) {
  const lower = (value || "").toLowerCase();
  if (lower.includes("leetcode")) return "LeetCode";
  if (lower.includes("geeksforgeeks") || lower.includes("gfg")) return "GeeksforGeeks";
  if (lower.includes("codeforces")) return "CodeForces";
  if (lower.includes("hackerrank")) return "HackerRank";
  if (lower.includes("codechef")) return "CodeChef";
  if (lower.includes("atcoder")) return "AtCoder";
  if (lower.includes("interviewbit")) return "InterviewBit";
  if (lower.includes("pramp")) return "Pramp";
  return "";
}

export default function ProblemForm({ isOpen, onClose, onAddProblem, existingProblems = [], onOpenExisting }) {
  const [problem, setProblem] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [platform, setPlatform] = useState("");
  const [tags, setTags] = useState([]);
  const [notes, setNotes] = useState("");
  const [dateStr, setDateStr] = useState(() => new Date().toISOString().slice(0, 10));
  const [keepOpen, setKeepOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isAutoDetecting, setIsAutoDetecting] = useState(false);
  const [error, setError] = useState("");
  const [aiFilled, setAiFilled] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError("");
      setAiFilled(false);
      setDateStr(new Date().toISOString().slice(0, 10));
    }
  }, [isOpen]);

  const existingMatch = useMemo(() => {
    const canon = problem.trim().toLowerCase();
    if (!canon) return null;
    return existingProblems.find((p) => (p.problemCanonical || p.problem || "").toLowerCase() === canon) || null;
  }, [problem, existingProblems]);

  const handleProblemChange = (val) => {
    setProblem(val);
    if (error) setError("");
    if (val.startsWith("http") && !platform) {
      const detected = detectPlatformFromUrl(val);
      if (detected) setPlatform(detected);
    }
  };

  const handleAutoFill = async () => {
    if (!problem.trim()) {
      setError("Enter a problem name or URL first.");
      return;
    }
    setIsAutoDetecting(true);
    setError("");
    try {
      const details = await autoDetectProblemDetails(problem.trim(), platform);
      if (details.problem) setProblem(details.problem);
      if (details.difficulty) setDifficulty(details.difficulty);
      if (details.platform) setPlatform(details.platform);
      if (details.tags?.length) {
        setTags((prev) => Array.from(new Set([...prev, ...details.tags])));
      }
      if (details.notes) setNotes(details.notes);
      setAiFilled(true);
    } catch (err) {
      setError(err.message || "Couldn't look up details with AI.");
    } finally {
      setIsAutoDetecting(false);
    }
  };

  const resetForm = () => {
    setProblem("");
    setDifficulty("");
    setPlatform("");
    setTags([]);
    setNotes("");
    setDateStr(new Date().toISOString().slice(0, 10));
    setError("");
    setAiFilled(false);
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!problem.trim()) {
      setError("Problem name or URL is required.");
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const parsedDate = dateStr ? new Date(`${dateStr}T12:00:00`) : new Date();
      const result = await onAddProblem({
        problem: problem.trim(),
        difficulty: difficulty || null,
        platform: platform || null,
        tags,
        notes: notes.trim(),
        createdAt: Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
      });
      if (result?.success) {
        resetForm();
        if (!keepOpen) onClose();
      } else {
        setError(result?.error || "Couldn't save this problem.");
      }
    } catch {
      setError("Couldn't save this problem. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Add a problem"
      size="md"
      footer={
        <div className="flex items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-[12px] text-text-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={keepOpen}
              onChange={(e) => setKeepOpen(e.target.checked)}
              className="rounded border-line accent-[var(--accent-strong)]"
            />
            Add another
          </label>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button
              variant="primary"
              isLoading={isLoading}
              onClick={handleSubmit}
              kbd="⌘↵"
            >
              {existingMatch ? "Add as revision" : "Add problem"}
            </Button>
          </div>
        </div>
      }
    >
      <form
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
            e.preventDefault();
            handleSubmit(e);
          }
        }}
        className="space-y-4"
      >
        <Field
          label="Problem name or URL"
          htmlFor="add-problem-input"
          error={error || undefined}
          rightSlot={
            <button
              type="button"
              onClick={handleAutoFill}
              disabled={isAutoDetecting || !problem.trim()}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-accent hover:underline disabled:opacity-40 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {isAutoDetecting ? "Looking it up…" : "Fill with AI"}
            </button>
          }
        >
          <Input
            id="add-problem-input"
            autoFocus
            placeholder="e.g. Reverse Linked List or paste a link"
            value={problem}
            onChange={(e) => handleProblemChange(e.target.value)}
            disabled={isLoading}
          />
        </Field>

        {existingMatch && (
          <div className="flex items-start justify-between gap-3 rounded-[10px] border border-warning-line bg-warning-soft px-3 py-2.5 text-[12px] text-warning">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>You already have this one. Adding will count as a new revision.</span>
            </div>
            {onOpenExisting && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenExisting(existingMatch);
                }}
                className="font-semibold underline whitespace-nowrap cursor-pointer"
              >
                Open
              </button>
            )}
          </div>
        )}

        {aiFilled && (
          <p className="inline-flex items-center gap-1.5 text-[12px] text-success">
            <Sparkles className="h-3.5 w-3.5" /> Details filled by AI — review and adjust if needed.
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Field label="Difficulty">
            <div className="grid grid-cols-3 gap-1.5 rounded-[10px] border border-line bg-surface-2 p-1">
              {[
                { key: "easy", label: "Easy", dot: "bg-success" },
                { key: "medium", label: "Medium", dot: "bg-warning" },
                { key: "hard", label: "Hard", dot: "bg-danger" },
              ].map((d) => {
                const active = difficulty === d.key;
                return (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => setDifficulty(active ? "" : d.key)}
                    className={[
                      "flex h-8 items-center justify-center gap-1.5 rounded-[7px] text-[12px] font-medium transition-all cursor-pointer",
                      active
                        ? "bg-surface-1 text-text-1 shadow-[var(--shadow-1)] border border-line"
                        : "text-text-3 hover:text-text-1",
                    ].join(" ")}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${d.dot}`} />
                    {d.label}
                  </button>
                );
              })}
            </div>
          </Field>

          <Field label="Platform">
            <Select
              ariaLabel="Platform"
              placeholder="Select platform…"
              value={platform}
              onChange={setPlatform}
              options={PLATFORM_OPTIONS}
            />
          </Field>
        </div>

        <Field label={`Topics (${tags.length})`}>
          <TagInput tags={tags} onChange={setTags} />
        </Field>

        <Field label="Date solved" htmlFor="add-problem-date">
          <Input
            id="add-problem-date"
            type="date"
            value={dateStr}
            onChange={(e) => setDateStr(e.target.value)}
            max={new Date().toISOString().slice(0, 10)}
          />
        </Field>

        <Field label="Notes / approach (optional)" htmlFor="add-problem-notes">
          <Textarea
            id="add-problem-notes"
            rows={3}
            placeholder="Key insight, time/space complexity, edge cases…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Field>
      </form>
    </Dialog>
  );
}
