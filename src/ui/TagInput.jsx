// src/ui/TagInput.jsx
import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { COMMON_TAGS } from "../Revision/constants";
import { TagChip } from "./Badge";

export function TagInput({ tags = [], onChange, placeholder = "Add topic tag…" }) {
  const [inputValue, setInputValue] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const suggestions = useMemo(() => {
    const q = inputValue.trim().toLowerCase();
    if (!q) return [];
    return COMMON_TAGS.filter(
      (t) => t.toLowerCase().includes(q) && !tags.some((e) => e.toLowerCase() === t.toLowerCase()),
    ).slice(0, 6);
  }, [inputValue, tags]);

  const addTag = (raw) => {
    const t = (raw || "").trim();
    if (!t) return;
    if (!tags.some((e) => e.toLowerCase() === t.toLowerCase())) {
      onChange([...tags, t]);
    }
    setInputValue("");
    setActiveIndex(-1);
  };

  const removeTag = (tag) => {
    onChange(tags.filter((t) => t !== tag));
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown" && suggestions.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp" && suggestions.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Escape") {
      setInputValue("");
      setActiveIndex(-1);
    } else if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        addTag(suggestions[activeIndex]);
      } else if (inputValue.trim()) {
        addTag(inputValue.replace(/,$/, ""));
      }
    } else if (e.key === "Backspace" && !inputValue && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-1.5 min-h-[42px] rounded-[8px] border border-line bg-surface-2 px-2.5 py-1.5 transition-all focus-within:border-accent focus-within:shadow-[0_0_0_3px_var(--accent-soft)]">
        {tags.map((tag) => (
          <TagChip key={tag} label={tag} onRemove={() => removeTag(tag)} />
        ))}
        <input
          type="text"
          role="combobox"
          aria-expanded={suggestions.length > 0}
          aria-autocomplete="list"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? placeholder : "Add another…"}
          className="flex-1 min-w-[120px] bg-transparent py-1 text-[13px] text-text-1 placeholder:text-text-4 focus:outline-none"
        />
      </div>

      <AnimatePresence>
        {suggestions.length > 0 && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute left-0 right-0 z-[70] mt-1.5 rounded-[12px] border border-line bg-surface-1 p-1 shadow-[var(--shadow-2)]"
          >
            {suggestions.map((s, idx) => (
              <li key={s} role="option" aria-selected={idx === activeIndex}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => addTag(s)}
                  className={[
                    "w-full text-left px-2.5 py-1.5 rounded-[8px] text-[13px] transition-colors cursor-pointer",
                    idx === activeIndex
                      ? "bg-accent-soft text-accent font-medium"
                      : "text-text-2 hover:bg-surface-2 hover:text-text-1",
                  ].join(" ")}
                >
                  {s}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

