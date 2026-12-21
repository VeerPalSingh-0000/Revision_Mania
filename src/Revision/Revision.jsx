// src/Revision/Revision.jsx
import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarCheck,
  Library,
  Search,
  Sparkles,
  Plus,
  Sun,
  Moon,
  LogOut,
  X,
  Pencil,
  Check,
  BookOpen,
  Download,
  ChevronDown,
  Trash2,
  AlertTriangle,
  WifiOff,
  RotateCcw,
} from "lucide-react";
import { logOut, updateDisplayName } from "../components/Auth.jsx";
import { useProblems } from "../hooks/useProblems.js";
import { useSettings } from "../hooks/useSettings.js";
import { useTheme } from "../hooks/useTheme.js";
import { useHotkeys } from "../hooks/useHotkeys.js";
import { useToast } from "../ui/Toast.jsx";
import { Logo } from "../ui/Logo.jsx";
import { Button } from "../ui/Button.jsx";
import { Avatar } from "../ui/Avatar.jsx";
import { Segmented } from "../ui/Segmented.jsx";
import { Drawer } from "../ui/Drawer.jsx";
import { Dialog } from "../ui/Dialog.jsx";
import { Input } from "../ui/Input.jsx";
import { Kbd } from "../ui/Kbd.jsx";
import { CardSkeleton, TableSkeleton } from "../ui/Skeleton.jsx";
import { formatInterval, isDue, normalizeIntervals } from "../lib/intervals.js";
import { formatTodayHeading } from "../lib/dates.js";
import { computeStreaks } from "../lib/streaks.js";
import { ActivityHeatmap } from "./ActivityHeatmap.jsx";
import { CommandPalette } from "./CommandPalette.jsx";
import RevisionList from "./RevisionList.jsx";
import AllProblemsTable from "./AllProblemsTable.jsx";
import ProblemForm from "./ProblemForm.jsx";
import ProblemDetailsModal from "./ProblemDetailsModal.jsx";
import AIImportModal from "./AIImport/AIImportModal.jsx";

// --- Interval Editor inside Profile Drawer (stores { days } only; fixes audit #6) ---
function IntervalEditor({ intervals, onSave, onReset, addToast }) {
  const [draft, setDraft] = useState(() => normalizeIntervals(intervals));
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setDraft(normalizeIntervals(intervals));
  }, [intervals]);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(normalizeIntervals(intervals));

  const updateDays = (idx, value) => {
    const num = Math.max(1, Math.min(730, parseInt(value, 10) || 1));
    setDraft((prev) => prev.map((it, i) => (i === idx ? { days: num } : it)));
  };

  const addStep = () => {
    if (draft.length >= 8) return;
    const last = draft[draft.length - 1]?.days || 30;
    setDraft([...draft, { days: Math.min(730, last * 2) }]);
  };

  const removeStep = (idx) => {
    if (draft.length <= 1) return;
    setDraft(draft.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    setIsSaving(true);
    const sorted = [...draft].sort((a, b) => a.days - b.days);
    const res = await onSave(sorted);
    setIsSaving(false);
    if (res.success) addToast("Revision schedule saved.", "success");
    else addToast(res.error || "Failed to save schedule.", "error");
  };

  const handleReset = async () => {
    const res = await onReset();
    if (res.success) addToast("Intervals reset to defaults.", "success");
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {draft.map((step, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-2 rounded-[10px] border border-line bg-surface-2 px-3 py-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-[11px] text-text-4 w-5">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="text-[13px] font-medium text-text-2 truncate">
                {formatInterval(step.days)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <input
                type="number"
                min="1"
                max="730"
                value={step.days}
                onChange={(e) => updateDays(idx, e.target.value)}
                aria-label={`Step ${idx + 1} days`}
                className="w-16 h-8 rounded-[6px] border border-line bg-surface-1 px-2 text-center font-mono text-[12px] text-text-1 focus:outline-none focus:border-accent"
              />
              <span className="text-[11px] text-text-4">d</span>
              <button
                type="button"
                disabled={draft.length <= 1}
                onClick={() => removeStep(idx)}
                aria-label={`Remove step ${idx + 1}`}
                className="p-1 text-text-3 hover:text-danger disabled:opacity-30 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={addStep} disabled={draft.length >= 8}>
            Add step
          </Button>
          <button
            type="button"
            onClick={handleReset}
            className="text-[12px] text-text-3 hover:text-text-1 cursor-pointer"
          >
            Reset
          </button>
        </div>
        <Button size="sm" variant="primary" disabled={!isDirty} isLoading={isSaving} onClick={handleSave}>
          Save
        </Button>
      </div>
    </div>
  );
}

// --- Help & Shortcuts Dialog ---
function HelpDialog({ isOpen, onClose }) {
  const [tab, setTab] = useState("guide");
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Guide & shortcuts"
      size="sm"
      zIndex={70}
      footer={
        <Button variant="primary" className="w-full" onClick={onClose}>
          Got it
        </Button>
      }
    >
      <div className="space-y-4">
        <Segmented
          fullWidth
          layoutId="help-tab"
          value={tab}
          onChange={setTab}
          options={[
            { value: "guide", label: "Guide" },
            { value: "shortcuts", label: "Shortcuts" },
          ]}
        />

        {tab === "guide" ? (
          <div className="space-y-3 text-[13px] text-text-2 leading-relaxed">
            {[
              { n: "01", t: "Catalog", b: "Add coding problems manually, paste links, or import screenshots with AI." },
              { n: "02", t: "Review", b: "Open Today to see every problem due right now and mark each solved." },
              { n: "03", t: "Compound", b: "Each solve pushes the next review out (3d → 7d → 30d → 90d)." },
            ].map((s) => (
              <div key={s.n} className="flex gap-3">
                <span className="font-display text-[22px] leading-none text-accent w-7 shrink-0">{s.n}</span>
                <p>
                  <strong className="text-text-1">{s.t}:</strong> {s.b}
                </p>
              </div>
            ))}
            <div className="rounded-[10px] border border-line bg-surface-2 p-3 text-[12px] text-text-3">
              Customize your review gaps anytime inside Profile → Revision schedule.
            </div>
          </div>
        ) : (
          <div className="space-y-2 text-[13px]">
            {[
              ["Command palette", "⌘ K"],
              ["New problem", "N"],
              ["AI Import", "I"],
              ["Go to Today", "1"],
              ["Go to Library", "2"],
              ["Guide & shortcuts", "?"],
              ["Close overlay", "Esc"],
            ].map(([label, key]) => (
              <div key={label} className="flex items-center justify-between py-1">
                <span className="text-text-2">{label}</span>
                <Kbd>{key}</Kbd>
              </div>
            ))}
          </div>
        )}
      </div>
    </Dialog>
  );
}

// --- Reset Account Confirm Dialog (requires typing RESET) ---
function ResetConfirmDialog({ isOpen, onClose, onConfirm }) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isOpen) setTyped("");
  }, [isOpen]);

  const handleConfirm = async () => {
    setBusy(true);
    await onConfirm();
    setBusy(false);
    onClose();
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Reset account data?"
      size="sm"
      zIndex={70}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant="danger-solid"
            disabled={typed.trim() !== "RESET"}
            isLoading={busy}
            onClick={handleConfirm}
          >
            Delete all data
          </Button>
        </div>
      }
    >
      <div className="space-y-3 text-[13px] text-text-2">
        <p>
          This permanently deletes all your problems and restores default intervals. Type{" "}
          <strong className="font-mono text-danger">RESET</strong> to continue.
        </p>
        <Input
          autoFocus
          placeholder="Type RESET"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
        />
      </div>
    </Dialog>
  );
}

// --- Main Authenticated Shell ---
export default function RevisionApp({ user }) {
  const { addToast } = useToast();
  const { preference, resolved, setTheme, toggle } = useTheme();
  const {
    problems,
    isLoading,
    error,
    addProblem,
    addProblemsInBulk,
    deleteProblem,
    restoreProblem,
    markAsSolved,
    undoSolve,
    snoozeProblem,
    updateNotes,
    bulkUpdateProblems,
    bulkDeleteProblems,
    clearAllProblems,
    refetch,
  } = useProblems(user);
  const { intervals, updateIntervals, resetToDefaults } = useSettings(user);

  const [view, setView] = useState("revision"); // revision | table
  const [libraryTopic, setLibraryTopic] = useState("all");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [isScheduleOpen, setIsScheduleOpen] = useState(true);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // Display name editing inside Profile Drawer
  const baseName = user.displayName || user.email?.split("@")[0] || "Learner";
  const [displayName, setDisplayName] = useState(baseName);
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(baseName);

  useEffect(() => {
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  const normIntervals = useMemo(() => normalizeIntervals(intervals), [intervals]);
  const dueCount = useMemo(
    () => problems.filter((p) => isDue(p, normIntervals)).length,
    [problems, normIntervals],
  );
  const streaks = useMemo(() => computeStreaks(problems), [problems]);
  const totalSolves = useMemo(
    () => problems.reduce((sum, p) => sum + (p.solveCount || 0), 0),
    [problems],
  );

  const easyCount = problems.filter((p) => p.difficulty?.toLowerCase() === "easy").length;
  const mediumCount = problems.filter((p) => p.difficulty?.toLowerCase() === "medium").length;
  const hardCount = problems.filter((p) => p.difficulty?.toLowerCase() === "hard").length;

  const topicCount = useMemo(() => {
    const set = new Set();
    problems.forEach((p) => (p.tags || []).forEach((t) => set.add(t.toLowerCase())));
    return set.size;
  }, [problems]);

  // Handlers with Undo toasts
  const handleSolve = async (problem) => {
    const res = await markAsSolved(problem.id, problem.solveCount || 0);
    if (!res.success) {
      addToast(res.error || "Couldn't mark solved.", "error");
      return;
    }
    const nextIdx = (problem.solveCount || 0) + 1;
    const msg =
      nextIdx >= normIntervals.length
        ? `"${problem.problem}" mastered. That's all ${normIntervals.length} reviews.`
        : `"${problem.problem}" revised. Next review in ${formatInterval(normIntervals[nextIdx].days)}.`;

    addToast(msg, "success", {
      duration: 6000,
      action: {
        label: "Undo",
        onClick: async () => {
          const u = await undoSolve(problem.id, res.previousState);
          if (u.success) addToast(`Undid solve for "${problem.problem}".`, "info");
        },
      },
    });
  };

  const handleSnooze = async (problem, days) => {
    const res = await snoozeProblem(problem.id, days);
    if (res.success) {
      addToast(`Snoozed "${problem.problem}" for ${days} ${days === 1 ? "day" : "days"}.`, "info");
    } else {
      addToast(res.error || "Couldn't snooze problem.", "error");
    }
  };

  const handleDelete = async (problem) => {
    const res = await deleteProblem(problem.id);
    if (res.success) {
      addToast(`Deleted "${problem.problem}".`, "info", {
        duration: 6000,
        action: {
          label: "Undo",
          onClick: async () => {
            await restoreProblem(problem.id);
            addToast(`Restored "${problem.problem}".`, "success");
          },
        },
      });
    } else {
      addToast(res.error || "Couldn't delete problem.", "error");
    }
  };

  const handleAddProblem = async (data) => {
    const res = await addProblem(data);
    if (res.success) {
      addToast(
        res.updated
          ? `Added a new revision for "${data.problem}".`
          : `Added "${data.problem}".`,
        "success",
      );
    }
    return res;
  };

  const handleSaveName = async () => {
    if (!tempName.trim()) return;
    const res = await updateDisplayName(tempName.trim());
    if (res.success) {
      setDisplayName(tempName.trim());
      setEditingName(false);
      addToast("Display name updated.", "success");
    } else {
      addToast(res.error || "Failed to update name.", "error");
    }
  };

  const handleClearAll = async () => {
    const res = await clearAllProblems();
    if (res.success) {
      await resetToDefaults();
      addToast("Account data reset.", "success");
    } else {
      addToast(res.error || "Failed to reset account.", "error");
    }
  };

  const handleExportJSON = () => {
    const blob = new Blob(
      [JSON.stringify({ exportedAt: new Date().toISOString(), intervals: normIntervals, problems }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `abhyas-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast("Backup exported as JSON.", "success");
  };

  const openFilterTopic = (topic) => {
    setLibraryTopic(topic);
    setView("table");
  };

  // Global keyboard shortcuts
  useHotkeys([
    { key: "k", meta: true, allowInInput: true, handler: (e) => { e.preventDefault(); setIsPaletteOpen((o) => !o); } },
    { key: "n", handler: () => setIsAddOpen(true) },
    { key: "i", handler: () => setIsAIOpen(true) },
    { key: "1", handler: () => setView("revision") },
    { key: "2", handler: () => setView("table") },
    { key: "?", shift: true, handler: () => setIsHelpOpen(true) },
  ]);

  return (
    <div className="min-h-[100dvh] bg-bg text-text-2 flex flex-col relative">
      <div className="absolute inset-x-0 top-0 h-[360px] abhyas-wash pointer-events-none" aria-hidden="true" />

      {/* Sticky AppBar */}
      <header className="sticky top-0 z-40 h-16 bg-bg/80 backdrop-blur-[14px] border-b border-line-subtle">
        <div className="mx-auto flex h-full max-w-[1120px] 2xl:max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Logo markSize={26} />
          </div>

          <div className="hidden md:flex items-center">
            <Segmented
              layoutId="appbar-nav"
              ariaLabel="Primary view"
              value={view}
              onChange={(v) => {
                if (v === "table") setLibraryTopic("all");
                setView(v);
              }}
              options={[
                {
                  value: "revision",
                  label: "Today",
                  icon: <CalendarCheck className="h-3.5 w-3.5" />,
                  badge: dueCount,
                },
                {
                  value: "table",
                  label: "Library",
                  icon: <Library className="h-3.5 w-3.5" />,
                },
              ]}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPaletteOpen(true)}
              aria-label="Open command palette"
              className="hidden lg:inline-flex h-9 items-center gap-2 rounded-[10px] border border-line bg-surface-2 px-3 text-[13px] text-text-3 hover:border-line-strong hover:text-text-1 transition-colors cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search…</span>
              <Kbd className="ml-2">⌘K</Kbd>
            </button>

            <Button
              variant="soft-accent"
              size="sm"
              className="hidden md:inline-flex"
              leftIcon={<Sparkles className="h-3.5 w-3.5" />}
              onClick={() => setIsAIOpen(true)}
            >
              AI Import
            </Button>

            <Button
              variant="primary"
              size="sm"
              className="hidden md:inline-flex"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              kbd="N"
              onClick={() => setIsAddOpen(true)}
            >
              Add problem
            </Button>

            <Button
              variant="icon"
              aria-label={`Switch to ${resolved === "dark" ? "light" : "dark"} mode`}
              onClick={toggle}
            >
              {resolved === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <button
              type="button"
              onClick={() => setIsProfileOpen(true)}
              aria-label="Open profile and settings"
              className="inline-flex items-center gap-2 rounded-full p-0.5 hover:ring-2 hover:ring-accent-line transition-all cursor-pointer"
            >
              <Avatar name={displayName} size={34} />
            </button>
          </div>
        </div>
      </header>

      {/* Offline Banner */}
      {isOffline && (
        <div className="border-b border-warning-line bg-warning-soft px-4 py-2 text-center text-[12px] font-medium text-warning flex items-center justify-center gap-2">
          <WifiOff className="h-3.5 w-3.5" />
          You're offline. Changes will sync when you're back.
        </div>
      )}

      {/* Main Content */}
      <main className="relative z-10 flex-1 mx-auto w-full max-w-[1120px] 2xl:max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-6 pb-28 md:pb-12 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-5">
          <div>
            <h1 className="font-display text-[36px] sm:text-[42px] leading-[1.05] text-text-1">
              {view === "revision" ? "Today" : "Library"}
            </h1>
            <p className="text-[13px] text-text-3 mt-1">
              {view === "revision"
                ? formatTodayHeading()
                : `${problems.length} ${problems.length === 1 ? "problem" : "problems"} · ${topicCount} ${topicCount === 1 ? "topic" : "topics"}`}
            </p>
          </div>

          {/* Summary Strip (hidden when 0 problems) */}
          {!isLoading && !error && problems.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Due today", value: dueCount, tone: dueCount > 0 ? "text-warning" : "text-success" },
                { label: "Streak", value: `${streaks.current}d`, tone: "text-text-1" },
                { label: "This week", value: streaks.thisWeek, tone: "text-accent" },
                { label: "Total solves", value: totalSolves, tone: "text-success" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-[14px] border border-line bg-surface-1 px-4 py-3 shadow-[var(--shadow-1)]"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-4">
                    {s.label}
                  </p>
                  <p className={`font-display text-[36px] leading-none mt-1.5 tabular-nums ${s.tone}`}>
                    {s.value}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="rounded-[20px] border border-danger-line bg-danger-soft/40 p-8 text-center space-y-3">
            <AlertTriangle className="h-7 w-7 text-danger mx-auto" />
            <h2 className="text-[16px] font-semibold text-text-1">Couldn't load your problems</h2>
            <p className="text-[13px] text-text-3 max-w-sm mx-auto">{error}</p>
            <Button variant="secondary" leftIcon={<RotateCcw className="h-4 w-4" />} onClick={refetch}>
              Try again
            </Button>
          </div>
        )}

        {/* Loading Skeletons */}
        {isLoading && !error && (
          view === "revision" ? (
            <div className="max-w-[760px] space-y-3">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : (
            <TableSkeleton rows={6} />
          )
        )}

        {/* Active View */}
        {!isLoading && !error && (
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {view === "revision" ? (
                <RevisionList
                  problems={problems}
                  intervals={normIntervals}
                  onSolve={handleSolve}
                  onSnooze={handleSnooze}
                  onDelete={handleDelete}
                  onOpenDetails={setSelectedProblem}
                  onAddProblem={() => setIsAddOpen(true)}
                  onOpenAIImport={() => setIsAIOpen(true)}
                  onGoToLibrary={() => setView("table")}
                />
              ) : (
                <AllProblemsTable
                  key={libraryTopic}
                  problems={problems}
                  intervals={normIntervals}
                  initialTopic={libraryTopic}
                  onSolve={handleSolve}
                  onDelete={handleDelete}
                  onBulkDelete={async (ids) => {
                    await bulkDeleteProblems(ids);
                    addToast(`Deleted ${ids.length} problem(s).`, "info");
                  }}
                  onBulkUpdate={async (ids, patch) => {
                    await bulkUpdateProblems(ids, patch);
                    addToast(`Updated ${ids.length} problem(s).`, "success");
                  }}
                  onOpenDetails={setSelectedProblem}
                  onAddProblem={() => setIsAddOpen(true)}
                  onOpenAIImport={() => setIsAIOpen(true)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="hidden md:block border-t border-line-subtle py-5 text-center text-[12px] text-text-4">
        Abhyas · Made with ♥ by Veer Pal Singh ·{" "}
        <button
          type="button"
          onClick={() => setIsHelpOpen(true)}
          className="hover:text-text-2 cursor-pointer"
        >
          Guide & shortcuts
        </button>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-surface-1/95 backdrop-blur-md border-t border-line flex items-center justify-around px-2 pb-[env(safe-area-inset-bottom)]"
      >
        <button
          type="button"
          onClick={() => setView("revision")}
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium cursor-pointer ${view === "revision" ? "text-accent" : "text-text-3"}`}
        >
          <CalendarCheck className="h-5 w-5" />
          <span>Today</span>
        </button>
        <button
          type="button"
          onClick={() => setView("table")}
          className={`flex flex-col items-center gap-0.5 text-[11px] font-medium cursor-pointer ${view === "table" ? "text-accent" : "text-text-3"}`}
        >
          <Library className="h-5 w-5" />
          <span>Library</span>
        </button>
        <button
          type="button"
          aria-label="Add problem"
          onClick={() => setIsAddOpen(true)}
          className="-mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-accent-strong text-accent-fg shadow-[var(--shadow-2)] active:scale-95 transition-transform cursor-pointer"
        >
          <Plus className="h-6 w-6" />
        </button>
        <button
          type="button"
          onClick={() => setIsAIOpen(true)}
          className="flex flex-col items-center gap-0.5 text-[11px] font-medium text-text-3 hover:text-accent cursor-pointer"
        >
          <Sparkles className="h-5 w-5" />
          <span>AI</span>
        </button>
        <button
          type="button"
          onClick={() => setIsProfileOpen(true)}
          className="flex flex-col items-center gap-0.5 text-[11px] font-medium text-text-3 hover:text-text-1 cursor-pointer"
        >
          <Avatar name={displayName} size={22} />
          <span>Profile</span>
        </button>
      </nav>

      {/* Profile & Settings Drawer */}
      <Drawer isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} ariaLabel="Profile and settings">
        <div className="flex items-center justify-between px-5 py-4 border-b border-line-subtle shrink-0">
          <h2 className="text-[18px] font-semibold text-text-1">Profile & settings</h2>
          <button
            type="button"
            onClick={() => setIsProfileOpen(false)}
            aria-label="Close profile drawer"
            className="p-1.5 rounded-[8px] text-text-3 hover:bg-surface-3 hover:text-text-1 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* User Identity */}
          <div className="flex items-center gap-3.5">
            <Avatar name={displayName} size={48} />
            <div className="flex-1 min-w-0">
              {editingName ? (
                <div className="flex items-center gap-1.5">
                  <Input
                    autoFocus
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveName();
                      if (e.key === "Escape") {
                        setTempName(displayName);
                        setEditingName(false);
                      }
                    }}
                    className="!h-8 text-[13px]"
                  />
                  <Button size="sm" variant="primary" aria-label="Save name" onClick={handleSaveName}>
                    <Check className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h3 className="text-[16px] font-semibold text-text-1 truncate">{displayName}</h3>
                  <button
                    type="button"
                    aria-label="Edit display name"
                    onClick={() => {
                      setTempName(displayName);
                      setEditingName(true);
                    }}
                    className="p-1 text-text-3 hover:text-accent cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
              <p className="text-[12px] text-text-3 truncate">{user.email}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: "Solves", val: totalSolves, cls: "text-success" },
              { label: "Problems", val: problems.length, cls: "text-text-1" },
              { label: "Streak", val: `${streaks.current}d`, cls: "text-warning" },
            ].map((st) => (
              <div key={st.label} className="rounded-[12px] border border-line bg-surface-2 p-3 text-center">
                <p className={`font-display text-[30px] leading-none tabular-nums ${st.cls}`}>{st.val}</p>
                <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-text-4 mt-1">{st.label}</p>
              </div>
            ))}
          </div>

          {/* Difficulty Split */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-3">Difficulty split</h4>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-3">
              {problems.length > 0 && (
                <>
                  <div style={{ width: `${(easyCount / problems.length) * 100}%` }} className="bg-success" />
                  <div style={{ width: `${(mediumCount / problems.length) * 100}%` }} className="bg-warning" />
                  <div style={{ width: `${(hardCount / problems.length) * 100}%` }} className="bg-danger" />
                </>
              )}
            </div>
            <div className="flex justify-between text-[12px] text-text-3 tabular-nums">
              <span className="text-success">{easyCount} Easy</span>
              <span className="text-warning">{mediumCount} Medium</span>
              <span className="text-danger">{hardCount} Hard</span>
            </div>
          </div>

          {/* Heatmap */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-3">Activity</h4>
            <ActivityHeatmap problems={problems} weeks={12} />
          </div>

          {/* Revision Schedule Accordion */}
          <div className="rounded-[14px] border border-line bg-surface-2/40 overflow-hidden">
            <button
              type="button"
              onClick={() => setIsScheduleOpen((o) => !o)}
              className="flex w-full items-center justify-between px-4 py-3 text-[13px] font-semibold text-text-1 cursor-pointer"
            >
              <span>Revision schedule</span>
              <ChevronDown className={`h-4 w-4 text-text-3 transition-transform ${isScheduleOpen ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {isScheduleOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4">
                    <IntervalEditor
                      intervals={normIntervals}
                      onSave={updateIntervals}
                      onReset={resetToDefaults}
                      addToast={addToast}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Appearance */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-3">Appearance</h4>
            <Segmented
              fullWidth
              layoutId="drawer-theme"
              value={preference}
              onChange={setTheme}
              options={[
                { value: "system", label: "System" },
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
            />
          </div>

          {/* Data & Help */}
          <div className="space-y-2">
            <Button
              variant="secondary"
              className="w-full justify-start"
              leftIcon={<Download className="h-4 w-4" />}
              onClick={handleExportJSON}
            >
              Export library (JSON)
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              leftIcon={<BookOpen className="h-4 w-4" />}
              onClick={() => setIsHelpOpen(true)}
            >
              Guide & shortcuts
            </Button>
          </div>

          {/* Danger Zone */}
          <div className="rounded-[14px] border border-danger-line bg-danger-soft/50 p-4 space-y-2.5">
            <h4 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-danger">
              Danger zone
            </h4>
            <p className="text-[12px] text-text-3">
              Permanently remove all problems and reset your intervals to default.
            </p>
            <Button
              variant="danger"
              size="sm"
              className="w-full"
              onClick={() => setIsResetOpen(true)}
            >
              Reset account data
            </Button>
          </div>

          <Button
            variant="secondary"
            className="w-full"
            leftIcon={<LogOut className="h-4 w-4" />}
            onClick={async () => {
              setIsProfileOpen(false);
              await logOut();
            }}
          >
            Sign out
          </Button>
        </div>
      </Drawer>

      {/* Overlays */}
      <ProblemForm
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAddProblem={handleAddProblem}
        existingProblems={problems}
        onOpenExisting={(p) => setSelectedProblem(p)}
      />

      <ProblemDetailsModal
        problem={selectedProblem}
        intervals={normIntervals}
        onClose={() => setSelectedProblem(null)}
        onSolve={handleSolve}
        onUpdateNotes={updateNotes}
        onDelete={handleDelete}
        onFilterTopic={openFilterTopic}
      />

      <AIImportModal
        isOpen={isAIOpen}
        onClose={() => setIsAIOpen(false)}
        onBulkAdd={addProblemsInBulk}
        existingProblems={problems}
        addToast={addToast}
      />

      <HelpDialog isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      <ResetConfirmDialog
        isOpen={isResetOpen}
        onClose={() => setIsResetOpen(false)}
        onConfirm={handleClearAll}
      />

      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        problems={problems}
        onNavigate={setView}
        onAddProblem={() => setIsAddOpen(true)}
        onOpenAIImport={() => setIsAIOpen(true)}
        onToggleTheme={toggle}
        resolvedTheme={resolved}
        onOpenProfile={() => setIsProfileOpen(true)}
        onSignOut={logOut}
        onSelectProblem={setSelectedProblem}
        onFilterTopic={openFilterTopic}
      />
    </div>
  );
}
