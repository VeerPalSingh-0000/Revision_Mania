// src/ui/Confetti.jsx
import React, { useMemo } from "react";
import { motion } from "framer-motion";

const COLORS = ["#8388FA", "#4ADE9F", "#FFCE6B", "#9DBBFF"];

export function ConfettiBurst({ active }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 24 }).map((_, i) => {
        const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
        const dist = 60 + Math.random() * 110;
        return {
          id: i,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 40,
          rot: Math.random() * 360,
          color: COLORS[i % COLORS.length],
          size: 6 + (i % 3) * 2,
        };
      }),
    [],
  );

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center overflow-hidden" aria-hidden="true">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: p.y + 80, scale: 0.4, opacity: 0, rotate: p.rot }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: "absolute",
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: p.id % 2 === 0 ? "999px" : "2px",
          }}
        />
      ))}
    </div>
  );
}

