// src/components/Loader.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function Loader() {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className="flex min-h-[100dvh] flex-col items-center justify-center bg-bg gap-4"
      role="status"
      aria-label="Loading Abhyas"
    >
      <div className="flex items-center gap-2">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.85, 1.15, 0.85] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.18, ease: "easeInOut" }}
            style={{ width: 8 + i * 2, height: 8 + i * 2 }}
            className={`rounded-full ${i === 2 ? "bg-success" : "bg-accent"}`}
          />
        ))}
      </div>
      {slow && (
        <p className="text-[13px] text-text-3">Still connecting…</p>
      )}
    </div>
  );
}
