// src/lib/intervals.js
// Single source of truth for spaced-repetition interval formatting & due math.

export const DEFAULT_INTERVALS = [
  { days: 3 },
  { days: 7 },
  { days: 30 },
  { days: 90 },
];

/**
 * Normalize legacy { label, days } or numeric arrays into { days }[] sorted ascending.
 */
export function normalizeIntervals(intervals) {
  if (!Array.isArray(intervals) || intervals.length === 0) {
    return DEFAULT_INTERVALS;
  }
  return intervals
    .map((item) => {
      if (typeof item === "number") return { days: Math.max(1, Math.round(item)) };
      const d = Number(item?.days);
      return { days: Number.isFinite(d) && d >= 1 ? Math.round(d) : 1 };
    })
    .filter((i) => i.days >= 1);
}

/**
 * Human-readable full interval label derived purely from days.
 * e.g. 3 -> "3 days", 7 -> "1 week", 30 -> "1 month", 90 -> "3 months"
 */
export function formatInterval(days) {
  const d = Math.max(1, Math.round(Number(days) || 1));
  if (d === 1) return "1 day";
  if (d === 7) return "1 week";
  if (d === 14) return "2 weeks";
  if (d === 21) return "3 weeks";
  if (d % 30 === 0) {
    const m = d / 30;
    return m === 1 ? "1 month" : `${m} months`;
  }
  if (d % 365 === 0) {
    const y = d / 365;
    return y === 1 ? "1 year" : `${y} years`;
  }
  if (d % 7 === 0 && d < 30) {
    return `${d / 7} weeks`;
  }
  return `${d} days`;
}

/**
 * Compact interval label for RhythmDots and badges.
 * e.g. 3 -> "3d", 7 -> "1w", 30 -> "1mo", 90 -> "3mo", 365 -> "1y"
 */
export function formatIntervalShort(days) {
  const d = Math.max(1, Math.round(Number(days) || 1));
  if (d >= 365 && d % 365 === 0) return `${d / 365}y`;
  if (d >= 30 && d % 30 === 0) return `${d / 30}mo`;
  if (d >= 7 && d % 7 === 0) return `${d / 7}w`;
  return `${d}d`;
}

/**
 * Convert Firestore Timestamp / Date / string into a local Date (or null).
 */
export function toDate(value) {
  if (!value) return null;
  if (typeof value?.toDate === "function") return value.toDate();
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Normalize a Date to local midnight.
 */
export function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Get the next due Date for a problem given intervals, accounting for snooze.
 * Returns null if the problem has mastered all intervals.
 */
export function getNextDueDate(problem, intervals = DEFAULT_INTERVALS) {
  const norm = normalizeIntervals(intervals);
  const count = problem?.solveCount || 0;
  if (count >= norm.length) return null;

  const snoozed = toDate(problem?.snoozedUntil);
  if (snoozed) {
    return startOfDay(snoozed);
  }

  const baseDate = count === 0 ? toDate(problem?.createdAt) : toDate(problem?.date);
  if (!baseDate) return null;

  const due = startOfDay(baseDate);
  due.setDate(due.getDate() + norm[count].days);
  return due;
}

/**
 * Number of calendar days from today until dueDate (negative = overdue).
 */
export function getDaysUntil(dueDate) {
  if (!dueDate) return null;
  const today = startOfDay(new Date());
  const due = startOfDay(dueDate);
  return Math.round((due - today) / (1000 * 60 * 60 * 24));
}

/**
 * True if problem is due today or overdue (and not mastered).
 */
export function isDue(problem, intervals = DEFAULT_INTERVALS) {
  const due = getNextDueDate(problem, intervals);
  if (!due) return false;
  return getDaysUntil(due) <= 0;
}

/**
 * Status descriptor for a problem's next review.
 */
export function getDueStatus(problem, intervals = DEFAULT_INTERVALS) {
  const norm = normalizeIntervals(intervals);
  if ((problem?.solveCount || 0) >= norm.length) {
    return { key: "mastered", label: "Mastered", variant: "success", days: null };
  }
  const due = getNextDueDate(problem, norm);
  if (!due) return { key: "upcoming", label: "Scheduled", variant: "neutral", days: null };
  const days = getDaysUntil(due);
  if (days < 0) {
    const abs = Math.abs(days);
    return {
      key: "overdue",
      label: `Overdue · ${abs} ${abs === 1 ? "day" : "days"}`,
      variant: "danger",
      days,
    };
  }
  if (days === 0) return { key: "today", label: "Due today", variant: "warning", days: 0 };
  if (days === 1) return { key: "tomorrow", label: "Due tomorrow", variant: "warning", days: 1 };
  return { key: "upcoming", label: `In ${days} days`, variant: "neutral", days };
}

