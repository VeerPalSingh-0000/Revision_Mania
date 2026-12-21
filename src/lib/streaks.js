// src/lib/streaks.js
import { toDate, startOfDay } from "./intervals";

function dateKey(date) {
  const d = startOfDay(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Collect counts of solve/log activity per local calendar day.
 */
export function buildActivityMap(problems = []) {
  const map = new Map();
  const bump = (ts) => {
    const d = toDate(ts);
    if (!d) return;
    const k = dateKey(d);
    map.set(k, (map.get(k) || 0) + 1);
  };

  for (const p of problems) {
    if (p.deletedAt) continue;
    if (Array.isArray(p.solveDates)) {
      for (const sd of p.solveDates) {
        if (sd) bump(sd);
      }
    }
    // Count initial creation as activity too if no solveDates recorded
    if (!p.solveDates || p.solveDates.filter(Boolean).length === 0) {
      bump(p.createdAt);
    }
  }
  return map;
}

export function computeStreaks(problems = []) {
  const map = buildActivityMap(problems);
  if (map.size === 0) return { current: 0, longest: 0, thisWeek: 0 };

  const today = startOfDay(new Date());
  let current = 0;
  const cursor = new Date(today);
  // Allow streak to stay alive if user hasn't solved yet today but solved yesterday
  if (!map.has(dateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (map.has(dateKey(cursor))) {
    current++;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Longest streak
  const sortedKeys = Array.from(map.keys()).sort();
  let longest = 0;
  let run = 0;
  let prev = null;
  for (const k of sortedKeys) {
    const [y, m, d] = k.split("-").map(Number);
    const cur = new Date(y, m - 1, d);
    if (prev) {
      const diff = Math.round((cur - prev) / (1000 * 60 * 60 * 24));
      run = diff === 1 ? run + 1 : 1;
    } else {
      run = 1;
    }
    if (run > longest) longest = run;
    prev = cur;
  }

  // Solved in last 7 days
  let thisWeek = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    thisWeek += map.get(dateKey(d)) || 0;
  }

  return { current, longest, thisWeek };
}

/**
 * Returns an array of weeks (default 12), each containing 7 day cells { date, key, count }.
 */
export function buildHeatmapWeeks(problems = [], weeks = 12) {
  const map = buildActivityMap(problems);
  const today = startOfDay(new Date());
  // Align end to Saturday of current week
  const end = new Date(today);
  const dayOfWeek = end.getDay(); // 0 = Sun
  end.setDate(end.getDate() + (6 - dayOfWeek));

  const totalDays = weeks * 7;
  const start = new Date(end);
  start.setDate(start.getDate() - (totalDays - 1));

  const grid = [];
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(start);
      cellDate.setDate(start.getDate() + w * 7 + d);
      const k = dateKey(cellDate);
      col.push({
        date: cellDate,
        key: k,
        count: map.get(k) || 0,
        isFuture: cellDate > today,
      });
    }
    grid.push(col);
  }
  return grid;
}

