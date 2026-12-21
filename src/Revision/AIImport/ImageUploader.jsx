// src/Revision/AIImport/ImageUploader.jsx
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, Image as ImageIcon, Zap, KeyRound, Sparkles, X, Eye, EyeOff } from "lucide-react";
import { Button } from "../../ui/Button";
import { Input, Textarea } from "../../ui/Input";
import { Segmented } from "../../ui/Segmented";
import { PLATFORM_OPTIONS } from "../constants";
import { getGeminiApiKey, saveGeminiApiKey } from "../../ai/extractProblems";

export default function ImageUploader({ onExtractImage, onExtractByNames, isExtracting }) {
  const [activeTab, setActiveTab] = useState("screenshot");
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [platformHint, setPlatformHint] = useState("LeetCode");
  const [isDragging, setIsDragging] = useState(false);
  const [quickNamesText, setQuickNamesText] = useState("");

  const [apiKey, setApiKey] = useState(() => getGeminiApiKey());
  const [showKeyConfig, setShowKeyConfig] = useState(() => !getGeminiApiKey());
  const [showKeyText, setShowKeyText] = useState(false);
  const [tempKeyInput, setTempKeyInput] = useState(() => getGeminiApiKey());
  const fileInputRef = useRef(null);

  useEffect(() => {
    const handlePaste = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
        if (!e.clipboardData?.files?.[0]?.type?.startsWith("image/")) return;
      }
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            handleImageSelected(blob);
            setActiveTab("screenshot");
            break;
          }
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

  const handleImageSelected = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSaveApiKey = () => {
    saveGeminiApiKey(tempKeyInput);
    setApiKey(tempKeyInput.trim());
    if (tempKeyInput.trim()) setShowKeyConfig(false);
  };

  const handleRemoveApiKey = () => {
    saveGeminiApiKey("");
    setApiKey("");
    setTempKeyInput("");
  };

  const detectedNames = quickNamesText
    .split(/[\n,]+/)
    .map((n) => n.trim())
    .filter(Boolean);

  const handleStart = () => {
    if (!apiKey) {
      setShowKeyConfig(true);
      return;
    }
    if (activeTab === "screenshot") {
      if (!selectedImage) return;
      onExtractImage(selectedImage, platformHint, apiKey);
    } else {
      if (!detectedNames.length) return;
      onExtractByNames(detectedNames, platformHint, apiKey);
    }
  };

  return (
    <div className="space-y-4">
      {/* API Key Status */}
      <div className="rounded-[12px] border border-line bg-surface-2/60 p-3 text-[12px]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <KeyRound className={`h-4 w-4 ${apiKey ? "text-success" : "text-warning"}`} />
            <span className="font-medium text-text-1">
              {apiKey ? "Gemini ready" : "Add API key"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowKeyConfig((s) => !s)}
            className="text-accent font-medium hover:underline cursor-pointer"
          >
            {showKeyConfig ? "Hide" : apiKey ? "Manage key" : "Set key"}
          </button>
        </div>
        <AnimatePresence initial={false}>
          {showKeyConfig && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-3 pt-3 border-t border-line-subtle space-y-2.5">
                <p className="text-[12px] text-text-3 leading-relaxed">
                  Stored only in this browser (localStorage). Never sent to our servers.{" "}
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent font-medium hover:underline"
                  >
                    Get a free key
                  </a>
                </p>
                <div className="flex items-center gap-2">
                  <Input
                    type={showKeyText ? "text" : "password"}
                    placeholder="Paste Gemini API key (AIzaSy…)"
                    value={tempKeyInput}
                    onChange={(e) => setTempKeyInput(e.target.value)}
                    className="font-mono text-[12px]"
                    rightIcon={
                      <button
                        type="button"
                        onClick={() => setShowKeyText((s) => !s)}
                        aria-label={showKeyText ? "Hide key" : "Show key"}
                        className="p-0.5 cursor-pointer"
                      >
                        {showKeyText ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    }
                  />
                  <Button size="md" variant="primary" onClick={handleSaveApiKey}>
                    Save
                  </Button>
                </div>
                {apiKey && (
                  <button
                    type="button"
                    onClick={handleRemoveApiKey}
                    className="text-[12px] text-danger hover:underline cursor-pointer"
                  >
                    Remove saved key
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mode Switch */}
      <Segmented
        fullWidth
        layoutId="ai-import-tab"
        value={activeTab}
        onChange={setActiveTab}
        options={[
          { value: "screenshot", label: "Screenshot", icon: <ImageIcon className="h-3.5 w-3.5" /> },
          { value: "quick-name", label: "Problem names", icon: <Zap className="h-3.5 w-3.5" /> },
        ]}
      />

      {activeTab === "screenshot" ? (
        !selectedImage ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files?.[0]) handleImageSelected(e.dataTransfer.files[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={[
              "flex min-h-[200px] flex-col items-center justify-center rounded-[18px] border-2 border-dashed p-8 text-center transition-all cursor-pointer",
              isDragging
                ? "border-accent bg-accent-soft"
                : "border-line-strong bg-surface-2/40 hover:border-accent-line hover:bg-surface-2/70",
            ].join(" ")}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleImageSelected(e.target.files[0])}
            />
            <div className="h-12 w-12 rounded-[14px] bg-accent-soft text-accent flex items-center justify-center mb-3">
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="text-[14px] font-medium text-text-1">
              Drop, paste (⌘V), or browse a screenshot
            </p>
            <p className="text-[12px] text-text-3 mt-1 max-w-sm">
              Capture a list from LeetCode, GeeksforGeeks, or any contest page.
            </p>
          </div>
        ) : (
          <div className="rounded-[16px] border border-line bg-surface-2/50 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-text-1 truncate">
                  {selectedImage.name || "Pasted screenshot"}
                </p>
                <p className="text-[11px] text-text-3 font-mono">
                  {(selectedImage.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => {
                  setSelectedImage(null);
                  setPreviewUrl(null);
                }}
                className="p-1.5 rounded-[8px] text-text-3 hover:bg-surface-3 hover:text-text-1 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative max-h-60 overflow-hidden rounded-[12px] border border-line bg-bg">
              <img src={previewUrl} alt="Screenshot preview" className="w-full max-h-60 object-contain" />
              {isExtracting && (
                <div
                  className="abhyas-scan-band absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-accent/25 to-transparent pointer-events-none"
                  aria-hidden="true"
                />
              )}
            </div>
          </div>
        )
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[12px]">
            <label htmlFor="ai-names-area" className="font-medium text-text-2">
              One problem per line or comma-separated
            </label>
            {detectedNames.length > 0 && (
              <span className="font-mono text-accent">
                {detectedNames.length} {detectedNames.length === 1 ? "problem" : "problems"} detected
              </span>
            )}
          </div>
          <Textarea
            id="ai-names-area"
            rows={5}
            className="font-mono text-[13px]"
            placeholder={"Trapping Rain Water\nLongest Substring Without Repeating Characters\nSubarray Sum Equals K"}
            value={quickNamesText}
            onChange={(e) => setQuickNamesText(e.target.value)}
          />
        </div>
      )}

      {/* Default Platform Pills */}
      <div className="space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-4">
          Default platform
        </p>
        <div className="flex flex-wrap gap-1.5">
          {PLATFORM_OPTIONS.slice(0, 6).map((p) => {
            const active = platformHint === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPlatformHint(p)}
                className={[
                  "px-2.5 py-1 rounded-full border text-[12px] font-medium transition-colors cursor-pointer",
                  active
                    ? "bg-accent-soft text-accent border-accent-line"
                    : "bg-surface-2 text-text-3 border-line hover:text-text-1",
                ].join(" ")}
              >
                {p}
              </button>
            );
          })}
        </div>
      </div>

      <Button
        variant="primary"
        size="lg"
        className="w-full"
        isLoading={isExtracting}
        disabled={
          (activeTab === "screenshot" && !selectedImage) ||
          (activeTab === "quick-name" && detectedNames.length === 0)
        }
        leftIcon={<Sparkles className="h-4 w-4" />}
        onClick={handleStart}
      >
        {isExtracting
          ? "Extracting with Gemini…"
          : activeTab === "screenshot"
          ? "Extract with AI"
          : "Look up problems"}
      </Button>
    </div>
  );
}
