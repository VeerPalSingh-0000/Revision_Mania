// src/Revision/AIImport/AIImportModal.jsx
import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Sparkles, CheckCircle2, AlertTriangle, X } from "lucide-react";
import { Dialog } from "../../ui/Dialog";
import { Button } from "../../ui/Button";
import ImageUploader from "./ImageUploader";
import ReviewScreen from "./ReviewScreen";
import {
  extractProblemsFromImage,
  autoDetectProblemDetails,
} from "../../ai/extractProblems";

export default function AIImportModal({
  isOpen,
  onClose,
  onBulkAdd,
  existingProblems = [],
  addToast,
}) {
  const [step, setStep] = useState("upload"); // upload | review | success
  const [isExtracting, setIsExtracting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [problemsList, setProblemsList] = useState([]);
  const [selectedIndices, setSelectedIndices] = useState(new Set());
  const [saveSummary, setSaveSummary] = useState(null);

  const existingCanonicalSet = useMemo(() => {
    const set = new Set();
    existingProblems.forEach((p) => {
      const canon = (p.problemCanonical || p.problem || "").toLowerCase().trim();
      if (canon) set.add(canon);
    });
    return set;
  }, [existingProblems]);

  useEffect(() => {
    if (isOpen) {
      setStep("upload");
      setIsExtracting(false);
      setIsSaving(false);
      setError(null);
      setProblemsList([]);
      setSelectedIndices(new Set());
      setSaveSummary(null);
    }
  }, [isOpen]);

  const handleExtractImage = async (imageFile, platformHint, apiKey) => {
    setIsExtracting(true);
    setError(null);
    try {
      const extracted = await extractProblemsFromImage(imageFile, platformHint, apiKey);
      if (!extracted || extracted.length === 0) {
        throw new Error("We couldn't find any problems. Try a clearer screenshot or type names instead.");
      }
      setProblemsList(extracted);
      setSelectedIndices(new Set(extracted.map((_, i) => i)));
      setStep("review");
      addToast?.(`Extracted ${extracted.length} problem(s). Review them below.`, "success");
    } catch (err) {
      setError(err.message || "Failed to extract problems from image.");
      addToast?.(err.message || "Extraction failed.", "error");
    } finally {
      setIsExtracting(false);
    }
  };

  const handleExtractByNames = async (namesList, platformHint, apiKey) => {
    setIsExtracting(true);
    setError(null);
    try {
      const results = await Promise.allSettled(
        namesList.map((name) => autoDetectProblemDetails(name, platformHint, apiKey)),
      );
      const items = results.map((res, idx) =>
        res.status === "fulfilled" && res.value
          ? res.value
          : {
              problem: namesList[idx],
              platform: platformHint || "LeetCode",
              difficulty: "medium",
              tags: [],
              notes: "",
              confidence: "low",
            },
      );
      setProblemsList(items);
      setSelectedIndices(new Set(items.map((_, i) => i)));
      setStep("review");
      addToast?.(`Prepared ${items.length} problem(s) for review.`, "success");
    } catch (err) {
      setError(err.message || "Failed to look up problem details.");
    } finally {
      setIsExtracting(false);
    }
  };

  const handleSave = async () => {
    const itemsToSave = problemsList.filter((_, i) => selectedIndices.has(i));
    if (itemsToSave.length === 0) return;
    setIsSaving(true);
    setError(null);
    try {
      const result = await onBulkAdd(itemsToSave);
      if (result.success) {
        setSaveSummary({ added: result.added || 0, updated: result.updated || 0 });
        setStep("success");
        addToast?.(
          `${result.added} new problem(s) added, ${result.updated} updated.`,
          "success",
        );
      } else {
        throw new Error(result.error || "Failed to save problems.");
      }
    } catch (err) {
      setError(err.message || "Failed to save problems.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      closeOnBackdrop={!isExtracting && !isSaving}
      size="xl"
      title={
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-accent" />
          <span>Import with AI</span>
        </span>
      }
      subtitle={
        step === "upload"
          ? "Paste a screenshot or type problem names."
          : step === "review"
          ? "Review and edit before adding to your library."
          : "All done."
      }
    >
      <div className="space-y-4">
        {/* Stepper */}
        <div className="flex items-center justify-center gap-2 pb-3 border-b border-line-subtle text-[12px] font-medium">
          {[
            { id: "upload", label: "1. Add" },
            { id: "review", label: "2. Review" },
            { id: "success", label: "3. Done" },
          ].map((s, idx) => (
            <React.Fragment key={s.id}>
              <span
                className={[
                  "px-2.5 py-1 rounded-full border transition-colors",
                  step === s.id
                    ? s.id === "success"
                      ? "bg-success-soft border-success-line text-success"
                      : "bg-accent-soft border-accent-line text-accent"
                    : "bg-surface-2 border-line-subtle text-text-3",
                ].join(" ")}
              >
                {s.label}
              </span>
              {idx < 2 && <span className="text-text-4">→</span>}
            </React.Fragment>
          ))}
        </div>

        {error && (
          <div className="flex items-start justify-between gap-2 rounded-[10px] border border-danger-line bg-danger-soft px-3 py-2.5 text-[13px] text-danger">
            <span className="inline-flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </span>
            <button type="button" onClick={() => setError(null)} className="p-0.5 cursor-pointer" aria-label="Dismiss error">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {step === "upload" && (
          <ImageUploader
            onExtractImage={handleExtractImage}
            onExtractByNames={handleExtractByNames}
            isExtracting={isExtracting}
          />
        )}

        {step === "review" && (
          <ReviewScreen
            problemsList={problemsList}
            setProblemsList={setProblemsList}
            selectedIndices={selectedIndices}
            setSelectedIndices={setSelectedIndices}
            existingCanonicalSet={existingCanonicalSet}
            onSave={handleSave}
            onBack={() => setStep("upload")}
            isSaving={isSaving}
          />
        )}

        {step === "success" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-10 flex flex-col items-center text-center space-y-4"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success-soft text-success border border-success-line">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <h3 className="font-display text-[32px] leading-tight text-text-1">
                {(saveSummary?.added || 0) + (saveSummary?.updated || 0)} problems added.
              </h3>
              <p className="text-[14px] text-text-3 mt-1">
                {saveSummary?.added || 0} new and {saveSummary?.updated || 0} existing updated as revisions.
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setStep("upload");
                  setProblemsList([]);
                  setSelectedIndices(new Set());
                }}
              >
                Import more
              </Button>
              <Button variant="primary" onClick={onClose}>
                Go to Today
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </Dialog>
  );
}
