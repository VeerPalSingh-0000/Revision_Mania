// src/ui/Dialog.jsx
import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { SPRING_SOFT } from "../lib/motion";

const MAX_W = {
  sm: "max-w-[420px]",
  md: "max-w-[480px]",
  lg: "max-w-[640px]",
  xl: "max-w-[820px]",
  palette: "max-w-[560px]",
};

/**
 * Reusable accessible Dialog shell.
 * Renders as a centered modal on >= sm and a bottom sheet on < sm.
 */
export function Dialog({
  isOpen,
  onClose,
  title,
  subtitle,
  size = "md",
  zIndex = 60,
  hideHeader = false,
  closeOnBackdrop = true,
  footer,
  headerRight,
  children,
  className = "",
}) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e) => {
      if (e.key === "Escape" && closeOnBackdrop) {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose, closeOnBackdrop]);

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ zIndex }}
          role="dialog"
          aria-modal="true"
          aria-label={typeof title === "string" ? title : undefined}
        >
          {/* Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-[var(--surface-overlay)] backdrop-blur-[6px]"
            onClick={() => closeOnBackdrop && onClose?.()}
            aria-hidden="true"
          />

          {/* Panel / Bottom Sheet */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={SPRING_SOFT}
            onClick={(e) => e.stopPropagation()}
            className={[
              "relative z-10 w-full flex flex-col bg-surface-1 border border-line shadow-[var(--shadow-3)]",
              "rounded-t-[24px] sm:rounded-[24px] max-h-[92dvh] sm:max-h-[88dvh] overflow-hidden",
              MAX_W[size] || MAX_W.md,
              className,
            ].join(" ")}
          >
            {/* Mobile drag handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
              <div className="h-1 w-10 rounded-full bg-line-strong" />
            </div>

            {!hideHeader && (
              <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-line-subtle shrink-0">
                <div className="min-w-0">
                  {title && (
                    <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-text-1 leading-snug">
                      {title}
                    </h2>
                  )}
                  {subtitle && (
                    <p className="text-[13px] text-text-3 mt-0.5">{subtitle}</p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {headerRight}
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close dialog"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-text-3 hover:bg-surface-3 hover:text-text-1 transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>

            {footer && (
              <div className="px-5 py-3.5 border-t border-line-subtle bg-surface-1 shrink-0">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

