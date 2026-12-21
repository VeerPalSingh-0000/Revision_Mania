// src/hooks/useHotkeys.js
import { useEffect } from "react";

function isTypingTarget(el) {
  if (!el) return false;
  const tag = el.tagName?.toLowerCase();
  return (
    tag === "input" ||
    tag === "textarea" ||
    tag === "select" ||
    el.isContentEditable
  );
}

/**
 * Registers global keyboard shortcuts.
 * handlers: Array<{ key: string, meta?: boolean, shift?: boolean, allowInInput?: boolean, handler: (e) => void }>
 */
export function useHotkeys(handlers = [], enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e) => {
      const typing = isTypingTarget(e.target);
      for (const h of handlers) {
        if (!h || !h.handler) continue;
        if (typing && !h.allowInInput) continue;
        const wantsMeta = Boolean(h.meta);
        const hasMeta = e.metaKey || e.ctrlKey;
        if (wantsMeta !== hasMeta) continue;
        if (Boolean(h.shift) !== e.shiftKey) continue;
        if (e.key.toLowerCase() === h.key.toLowerCase()) {
          h.handler(e);
          return;
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlers, enabled]);
}

