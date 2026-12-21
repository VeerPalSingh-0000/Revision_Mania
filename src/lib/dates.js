// src/lib/dates.js
import { toDate, startOfDay } from "./intervals";

export function formatShortDate(value) {
  const d = toDate(value);
  if (!d) return "—";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function formatFullDate(value) {
  const d = toDate(value);
  if (!d) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value) {
  const d = toDate(value);
  if (!d) return "—";
  const date = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const time = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${date}, ${time}`;
}

export function formatTodayHeading() {
  return new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function formatRelativeDate(value) {
  const d = toDate(value);
  if (!d) return "—";
  const today = startOfDay(new Date());
  const target = startOfDay(d);
  const diffDays = Math.round((today - target) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays === -1) return "Tomorrow";
  if (diffDays > 1 && diffDays < 7) return `${diffDays}d ago`;
  if (diffDays >= 7 && diffDays < 30) {
    const w = Math.floor(diffDays / 7);
    return w === 1 ? "1 week ago" : `${w} weeks ago`;
  }
  if (diffDays >= 30 && diffDays < 365) {
    const m = Math.floor(diffDays / 30);
    return m === 1 ? "1 mo ago" : `${m} mos ago`;
  }
  if (diffDays < 0) return `In ${Math.abs(diffDays)}d`;
  return formatFullDate(d);
}

