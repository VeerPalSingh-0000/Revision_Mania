// src/Revision/CommandPalette.jsx
import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Search,
  Plus,
  Sparkles,
  CalendarCheck,
  Library,
  Sun,
  Moon,
  User,
  LogOut,
  Hash,
  FileCode2,
} from "lucide-react";
import { Dialog } from "../ui/Dialog";
import { Kbd } from "../ui/Kbd";

export function CommandPalette({
  isOpen,
  onClose,
  problems = [],
  onNavigate,
  onAddProblem,
  onOpenAIImport,
  onToggleTheme,
  resolvedTheme,
  onOpenProfile,
  onSignOut,
  onSelectProblem,
  onFilterTopic,
}) {
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setActiveIdx(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  const topics = useMemo(() => {
    const set = new Set();
    problems.forEach((p) => (p.tags || []).forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [problems]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const actions = [
      { id: "act-add", group: "Actions", label: "Add problem", hint: "N", icon: <Plus className="h-4 w-4" />, run: onAddProblem },
      { id: "act-ai", group: "Actions", label: "Import with AI", hint: "I", icon: <Sparkles className="h-4 w-4 text-accent" />, run: onOpenAIImport },
      {
        id: "act-theme",
        group: "Actions",
        label: `Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`,
        icon: resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />,
        run: onToggleTheme,
      },
      { id: "act-profile", group: "Actions", label: "Open profile & settings", icon: <User className="h-4 w-4" />, run: onOpenProfile },
      { id: "act-signout", group: "Actions", label: "Sign out", icon: <LogOut className="h-4 w-4" />, run: onSignOut },
    ];
    const nav = [
      { id: "nav-today", group: "Navigate", label: "Go to Today", hint: "1", icon: <CalendarCheck className="h-4 w-4" />, run: () => onNavigate("revision") },
      { id: "nav-library", group: "Navigate", label: "Go to Library", hint: "2", icon: <Library className="h-4 w-4" />, run: () => onNavigate("table") },
    ];
    const probs = problems
      .filter((p) => !q || p.problem.toLowerCase().includes(q) || (p.platform || "").toLowerCase().includes(q))
      .slice(0, q ? 8 : 4)
      .map((p) => ({
        id: `prob-${p.id}`,
        group: "Problems",
        label: p.problem,
        sub: p.platform || "",
        icon: <FileCode2 className="h-4 w-4 text-text-3" />,
        run: () => onSelectProblem(p),
      }));
    const topicItems = q
      ? topics
          .filter((t) => t.toLowerCase().includes(q))
          .slice(0, 5)
          .map((t) => ({
            id: `topic-${t}`,
            group: "Topics",
            label: t,
            icon: <Hash className="h-4 w-4 text-text-3" />,
            run: () => onFilterTopic(t),
          }))
      : [];

    const all = [
      ...actions.filter((a) => !q || a.label.toLowerCase().includes(q)),
      ...nav.filter((n) => !q || n.label.toLowerCase().includes(q)),
      ...probs,
      ...topicItems,
    ];
    return all;
  }, [query, problems, topics, resolvedTheme, onAddProblem, onOpenAIImport, onToggleTheme, onOpenProfile, onSignOut, onNavigate, onSelectProblem, onFilterTopic]);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => (items.length ? (i + 1) % items.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
    } else if (e.key === "Enter" && items[activeIdx]) {
      e.preventDefault();
      onClose();
      items[activeIdx].run?.();
    }
  };

  // Group items preserving order
  const groups = [];
  const seen = new Map();
  items.forEach((item, globalIndex) => {
    if (!seen.has(item.group)) {
      const g = { name: item.group, entries: [] };
      seen.set(item.group, g);
      groups.push(g);
    }
    seen.get(item.group).entries.push({ ...item, globalIndex });
  });

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      size="palette"
      zIndex={80}
      hideHeader
      className="!p-0"
    >
      <div className="-mx-5 -my-4 flex flex-col">
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-line-subtle">
          <Search className="h-4 w-4 text-text-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search problems…"
            className="flex-1 bg-transparent text-[14px] text-text-1 placeholder:text-text-4 focus:outline-none"
          />
          <Kbd>esc</Kbd>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-2 space-y-2">
          {items.length === 0 ? (
            <p className="py-10 text-center text-[13px] text-text-3">
              No matching commands or problems.
            </p>
          ) : (
            groups.map((g) => (
              <div key={g.name}>
                <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-text-4">
                  {g.name}
                </p>
                {g.entries.map((entry) => {
                  const active = entry.globalIndex === activeIdx;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onMouseEnter={() => setActiveIdx(entry.globalIndex)}
                      onClick={() => {
                        onClose();
                        entry.run?.();
                      }}
                      className={[
                        "flex w-full items-center justify-between gap-3 rounded-[10px] px-2.5 py-2 text-left text-[13px] transition-colors cursor-pointer",
                        active ? "bg-accent-soft text-text-1" : "text-text-2 hover:bg-surface-2",
                      ].join(" ")}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className={active ? "text-accent" : "text-text-3"}>{entry.icon}</span>
                        <span className="truncate font-medium">{entry.label}</span>
                        {entry.sub && (
                          <span className="text-[12px] text-text-4 truncate">{entry.sub}</span>
                        )}
                      </span>
                      {entry.hint && <Kbd>{entry.hint}</Kbd>}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2 border-t border-line-subtle bg-surface-2/40 text-[11px] text-text-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1"><Kbd>↑↓</Kbd> navigate</span>
            <span className="inline-flex items-center gap-1"><Kbd>↵</Kbd> select</span>
          </div>
          <span className="inline-flex items-center gap-1"><Kbd>esc</Kbd> close</span>
        </div>
      </div>
    </Dialog>
  );
}

