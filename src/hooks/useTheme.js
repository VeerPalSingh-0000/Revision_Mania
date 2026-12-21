// src/hooks/useTheme.js
import { useState, useEffect, useCallback } from "react";
import { getStoredTheme, resolveTheme, applyTheme } from "../lib/theme";

export function useTheme() {
  const [preference, setPreference] = useState(() => getStoredTheme());
  const [resolved, setResolved] = useState(() => resolveTheme(getStoredTheme()));

  useEffect(() => {
    const r = applyTheme(preference);
    setResolved(r);
  }, [preference]);

  useEffect(() => {
    if (preference !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => setResolved(applyTheme("system"));
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, [preference]);

  const toggle = useCallback(() => {
    setPreference((prev) => {
      const current = resolveTheme(prev);
      return current === "dark" ? "light" : "dark";
    });
  }, []);

  return { preference, resolved, setTheme: setPreference, toggle };
}

