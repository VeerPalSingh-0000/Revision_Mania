// src/lib/motion.js
// Shared Framer Motion constants matching the Abhyas redesign spec.

export const DUR = {
  instant: 0.08,
  fast: 0.15,
  base: 0.22,
  slow: 0.4,
};

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];
export const EASE_IN_OUT = [0.65, 0, 0.35, 1];

export const SPRING_SOFT = { type: "spring", stiffness: 260, damping: 28 };
export const SPRING_SNAPPY = { type: "spring", stiffness: 420, damping: 32 };
export const SPRING_DRAWER = { type: "spring", stiffness: 220, damping: 30 };

