// src/ui/Toast.jsx
import React, { createContext, useContext, useState, useCallback, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertTriangle, Info, X, Loader2 } from "lucide-react";

const ToastContext = createContext(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}

function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    const t = timersRef.current.get(id);
    if (t) {
      clearTimeout(t);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  /**
   * addToast(message, type, optionsOrDuration)
   * optionsOrDuration: number (ms) OR { duration, action: { label, onClick } }
   */
  const addToast = useCallback(
    (message, type = "info", optionsOrDuration) => {
      let duration = type === "error" ? 7000 : 3500;
      let action = null;

      if (typeof optionsOrDuration === "number") {
        duration = optionsOrDuration;
      } else if (optionsOrDuration && typeof optionsOrDuration === "object") {
        if (optionsOrDuration.duration !== undefined) duration = optionsOrDuration.duration;
        if (optionsOrDuration.action) action = optionsOrDuration.action;
      }

      if (action && (!optionsOrDuration || optionsOrDuration.duration === undefined)) {
        duration = 6000;
      }

      const id = makeId();

      setToasts((prev) => {
        // Dedupe identical message within active toasts
        const existing = prev.find((t) => t.message === message && t.type === type && !action);
        if (existing) {
          return prev.map((t) =>
            t.id === existing.id ? { ...t, count: (t.count || 1) + 1 } : t,
          );
        }
        return [{ id, message, type, duration, action, count: 1 }, ...prev].slice(0, 3);
      });

      if (type !== "loading" && duration > 0) {
        const timer = setTimeout(() => removeToast(id), duration);
        timersRef.current.set(id, timer);
      }
      return id;
    },
    [removeToast],
  );

  const value = useMemo(() => ({ addToast, removeToast }), [addToast, removeToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed bottom-20 md:bottom-5 left-1/2 md:left-auto md:right-5 -translate-x-1/2 md:translate-x-0 z-[100] flex flex-col gap-2 w-[calc(100vw-32px)] max-w-[380px] pointer-events-none"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <ToastItem
              key={toast.id}
              toast={toast}
              onDismiss={() => removeToast(toast.id)}
            />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

const STYLES = {
  info: { Icon: Info, color: "text-info", border: "border-info-line", bar: "bg-info" },
  success: { Icon: CheckCircle2, color: "text-success", border: "border-success-line", bar: "bg-success" },
  warning: { Icon: AlertTriangle, color: "text-warning", border: "border-warning-line", bar: "bg-warning" },
  error: { Icon: AlertTriangle, color: "text-danger", border: "border-danger-line", bar: "bg-danger" },
  loading: { Icon: Loader2, color: "text-accent", border: "border-accent-line", bar: "bg-accent" },
};

function ToastItem({ toast, onDismiss }) {
  const s = STYLES[toast.type] || STYLES.info;
  const Icon = s.Icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      role={toast.type === "error" ? "alert" : "status"}
      className={`pointer-events-auto relative overflow-hidden flex items-center gap-2.5 min-h-[44px] rounded-[12px] bg-surface-1 border ${s.border} px-3.5 py-2.5 shadow-[var(--shadow-2)] backdrop-blur-md`}
    >
      <Icon
        className={`h-4 w-4 shrink-0 ${s.color} ${toast.type === "loading" ? "animate-spin" : ""}`}
        aria-hidden="true"
      />
      <p className="flex-1 text-[13px] text-text-1 leading-snug">
        {toast.message}
        {toast.count > 1 && (
          <span className="ml-1.5 font-mono text-[11px] text-text-3">×{toast.count}</span>
        )}
      </p>
      {toast.action && (
        <button
          type="button"
          onClick={() => {
            toast.action.onClick?.();
            onDismiss();
          }}
          className="px-2 py-1 rounded-[6px] text-[12px] font-semibold text-accent hover:bg-accent-soft transition-colors cursor-pointer whitespace-nowrap"
        >
          {toast.action.label}
        </button>
      )}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="p-1 rounded-[6px] text-text-3 hover:text-text-1 hover:bg-surface-3 transition-colors cursor-pointer shrink-0"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      {toast.type !== "loading" && toast.duration > 0 && (
        <motion.div
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: toast.duration / 1000, ease: "linear" }}
          style={{ transformOrigin: "left" }}
          className={`absolute bottom-0 left-0 right-0 h-[2px] opacity-60 ${s.bar}`}
          aria-hidden="true"
        />
      )}
    </motion.div>
  );
}

