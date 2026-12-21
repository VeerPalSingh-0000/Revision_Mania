// src/ui/Avatar.jsx
import React from "react";

const GRADIENTS = [
  "linear-gradient(135deg, #6366F1, #8B5CF6)",
  "linear-gradient(135deg, #22C58B, #0EA5E9)",
  "linear-gradient(135deg, #F5A524, #EF4444)",
  "linear-gradient(135deg, #4C8DF6, #6366F1)",
  "linear-gradient(135deg, #EC4899, #8B5CF6)",
  "linear-gradient(135deg, #14B8A6, #6366F1)",
];

function pickGradient(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}

export function Avatar({ name = "U", size = 36, className = "" }) {
  const safe = (name || "U").trim();
  const initial = safe ? safe[0].toUpperCase() : "U";
  return (
    <div
      style={{
        width: size,
        height: size,
        background: pickGradient(safe),
        fontSize: Math.max(12, Math.round(size * 0.4)),
      }}
      className={`rounded-full flex items-center justify-center font-semibold text-white ring-1 ring-line select-none shrink-0 ${className}`}
      aria-hidden="true"
    >
      {initial}
    </div>
  );
}

