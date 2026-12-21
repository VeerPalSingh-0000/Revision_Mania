// src/components/LandingPage.jsx
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Check,
  ChevronDown,
  Sun,
  Moon,
  PlayCircle,
  WifiOff,
  ShieldCheck,
  SlidersHorizontal,
  Search,
  BarChart3,
  CalendarCheck,
  RotateCcw,
  Menu,
  X,
} from "lucide-react";
import { Logo } from "../ui/Logo";
import { Button } from "../ui/Button";
import { DifficultyBadge, PlatformBadge, StatusPill } from "../ui/Badge";
import { RhythmDots } from "../ui/RhythmDots";
import { useTheme } from "../hooks/useTheme";
import { EASE_OUT_EXPO } from "../lib/motion";

const INITIAL_DEMO = [
  {
    id: "d1",
    problem: "3Sum",
    difficulty: "medium",
    platform: "LeetCode",
    status: { label: "Overdue · 1 day", variant: "danger" },
    count: 1,
    tags: ["Two Pointers", "Array"],
  },
  {
    id: "d2",
    problem: "LRU Cache",
    difficulty: "hard",
    platform: "InterviewBit",
    status: { label: "Due today", variant: "warning" },
    count: 2,
    tags: ["Linked List", "Design"],
  },
  {
    id: "d3",
    problem: "Two Sum",
    difficulty: "easy",
    platform: "LeetCode",
    status: { label: "Due tomorrow", variant: "neutral" },
    count: 3,
    tags: ["Hash Table", "Array"],
  },
];

const DEMO_INTERVALS = [{ days: 3 }, { days: 7 }, { days: 30 }, { days: 90 }];

function LivePreview() {
  const [items, setItems] = useState(INITIAL_DEMO);

  const handleSolve = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="relative">
      <div className="rounded-[24px] border border-line bg-surface-1 shadow-[var(--shadow-3)] overflow-hidden transition-transform duration-300 lg:rotate-[1deg] lg:hover:rotate-0">
        {/* Title bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-line-subtle bg-surface-2/60">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
            <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          </div>
          <span className="font-mono text-[11px] text-text-3">abhyas.app/today</span>
          <span className="w-10" />
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-3 min-h-[290px]">
          <div className="flex items-center justify-between pb-1">
            <div>
              <h3 className="font-display text-[22px] leading-none text-text-1">Today</h3>
              <p className="text-[12px] text-text-3 mt-1 tabular-nums">
                {items.length} {items.length === 1 ? "problem" : "problems"} to revise
              </p>
            </div>
            {items.length < INITIAL_DEMO.length && (
              <button
                type="button"
                onClick={() => setItems(INITIAL_DEMO)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-accent hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset demo
              </button>
            )}
          </div>

          <AnimatePresence mode="popLayout">
            {items.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center text-center py-10 px-4 rounded-[16px] border border-line-subtle bg-surface-2/50"
              >
                <div className="h-10 w-10 rounded-full bg-success-soft text-success flex items-center justify-center mb-3">
                  <Check className="h-5 w-5" />
                </div>
                <p className="font-display text-[22px] text-text-1">Queue cleared.</p>
                <p className="text-[12px] text-text-3 mt-1">That's the whole daily loop.</p>
                <Button
                  size="sm"
                  variant="soft-accent"
                  className="mt-4"
                  onClick={() => setItems(INITIAL_DEMO)}
                >
                  Replay preview
                </Button>
              </motion.div>
            ) : (
              items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 40, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-[14px] border border-line bg-surface-2/50 p-3.5 space-y-2.5 text-left"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <DifficultyBadge difficulty={item.difficulty} />
                      <PlatformBadge platform={item.platform} />
                    </div>
                    <StatusPill variant={item.status.variant}>{item.status.label}</StatusPill>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[15px] font-semibold text-text-1 leading-tight">{item.problem}</p>
                      <div className="mt-1.5">
                        <RhythmDots count={item.count} intervals={DEMO_INTERVALS} size="sm" />
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="success"
                      leftIcon={<Check className="h-3.5 w-3.5" />}
                      onClick={() => handleSolve(item.id)}
                    >
                      Solve
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Subtle floating chip */}
      <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-line bg-surface-1 px-3 py-1.5 text-[12px] font-medium text-text-2 shadow-[var(--shadow-2)] absolute -bottom-3 -left-4">
        <span className="h-2 w-2 rounded-full bg-success" />
        Next review in 7 days
      </div>
    </div>
  );
}

function ForgettingCurve() {
  const [hovered, setHovered] = useState(null);
  const points = [
    { x: 110, y: 55, label: "Review 1 · 3 days", note: "Retention back to 94%" },
    { x: 200, y: 45, label: "Review 2 · 1 week", note: "Retention back to 92%" },
    { x: 315, y: 38, label: "Review 3 · 1 month", note: "Retention back to 95%" },
    { x: 430, y: 34, label: "Review 4 · 3 months", note: "Long-term memory" },
  ];

  return (
    <div className="relative rounded-[20px] border border-line bg-surface-1 p-5 sm:p-6 shadow-[var(--shadow-1)]">
      <svg viewBox="0 0 480 220" className="w-full h-auto" role="img" aria-label="Forgetting curve vs spaced repetition retention chart">
        {/* Grid lines */}
        <line x1="40" y1="30" x2="460" y2="30" stroke="var(--line-subtle)" strokeDasharray="3 4" />
        <line x1="40" y1="100" x2="460" y2="100" stroke="var(--line-subtle)" strokeDasharray="3 4" />
        <line x1="40" y1="170" x2="460" y2="170" stroke="var(--line)" />
        <line x1="40" y1="20" x2="40" y2="170" stroke="var(--line)" />

        <text x="10" y="34" fill="var(--text-4)" fontSize="10" fontFamily="var(--font-mono)">100%</text>
        <text x="16" y="104" fill="var(--text-4)" fontSize="10" fontFamily="var(--font-mono)">50%</text>
        <text x="22" y="174" fill="var(--text-4)" fontSize="10" fontFamily="var(--font-mono)">0%</text>

        {/* Without review decay curve */}
        <motion.path
          d="M40 32 Q 110 120, 210 148 T 460 165"
          fill="none"
          stroke="var(--text-4)"
          strokeWidth="2"
          strokeDasharray="5 5"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />

        {/* Spaced repetition sawtooth */}
        <motion.path
          d="M40 32 Q 75 95, 110 108 L110 55 Q 155 96, 200 105 L200 45 Q 258 84, 315 92 L315 38 Q 372 68, 430 74 L430 34 Q 446 42, 460 44"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />

        {/* Reset nodes */}
        {points.map((pt, idx) => (
          <g
            key={pt.label}
            className="cursor-pointer"
            onMouseEnter={() => setHovered(idx)}
            onMouseLeave={() => setHovered(null)}
          >
            <circle cx={pt.x} cy={pt.y} r="10" fill="var(--accent-soft)" />
            <circle cx={pt.x} cy={pt.y} r="4.5" fill="var(--accent)" stroke="var(--surface-1)" strokeWidth="2" />
            <text
              x={pt.x}
              y="192"
              textAnchor="middle"
              fill="var(--text-3)"
              fontSize="10"
              fontFamily="var(--font-mono)"
            >
              {idx === 0 ? "3d" : idx === 1 ? "1w" : idx === 2 ? "1mo" : "3mo"}
            </text>
          </g>
        ))}
      </svg>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-text-2">
            <span className="h-0.5 w-4 rounded bg-accent" /> With Abhyas
          </span>
          <span className="inline-flex items-center gap-1.5 text-text-3">
            <span className="h-0.5 w-4 border-b border-dashed border-text-4" /> Without review
          </span>
        </div>
        <span className="text-text-3 font-mono text-[11px]">
          {hovered !== null ? `${points[hovered].label} · ${points[hovered].note}` : "Hover a dot to inspect"}
        </span>
      </div>
    </div>
  );
}

const FAQS = [
  {
    q: "Is Abhyas free to use?",
    a: "Yes. Core tracking, custom intervals, cloud sync, and offline PWA support are completely free.",
  },
  {
    q: "How do the revision intervals work?",
    a: "Every problem you log is scheduled after 3 days, 1 week, 1 month, and 3 months. Each time you mark it solved, the next review is queued from that date.",
  },
  {
    q: "Can I customize the review gaps?",
    a: "Yes. Open your Profile drawer to edit, add, remove, or reorder steps anywhere from 1 to 730 days.",
  },
  {
    q: "Does it work with any coding platform?",
    a: "Yes. Log problems from LeetCode, GeeksforGeeks, Codeforces, HackerRank, CodeChef, AtCoder, InterviewBit, Pramp, or any custom URL.",
  },
  {
    q: "Is my Gemini API key safe?",
    a: "When you provide your own key for AI Import, it is stored solely in your browser's localStorage and sent directly to Google's Gemini API—never to our servers.",
  },
  {
    q: "Can I export my problem history?",
    a: "Yes. Export your full library as JSON or CSV anytime directly from the Profile drawer.",
  },
];

export default function LandingPage({ onSignIn, onSignUp }) {
  const { resolved, toggle } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id) => {
    setMobileMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-[100dvh] bg-bg text-text-2 relative overflow-x-clip">
      <div className="absolute inset-x-0 top-0 h-[640px] abhyas-wash pointer-events-none" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 h-[640px] abhyas-grain pointer-events-none" aria-hidden="true" />

      {/* Sticky Navigation */}
      <header
        className={[
          "sticky top-0 z-40 h-16 transition-all duration-200",
          scrolled ? "bg-bg/80 backdrop-blur-[14px] border-b border-line-subtle" : "bg-transparent",
        ].join(" ")}
      >
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between px-5 sm:px-6">
          <Logo />

          <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-text-3" aria-label="Primary">
            <button type="button" onClick={() => scrollTo("how-it-works")} className="hover:text-text-1 transition-colors cursor-pointer">
              How it works
            </button>
            <button type="button" onClick={() => scrollTo("features")} className="hover:text-text-1 transition-colors cursor-pointer">
              Features
            </button>
            <button type="button" onClick={() => scrollTo("faq")} className="hover:text-text-1 transition-colors cursor-pointer">
              FAQ
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <Button
              variant="icon"
              aria-label={`Switch to ${resolved === "dark" ? "light" : "dark"} mode`}
              onClick={toggle}
            >
              {resolved === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" onClick={onSignIn}>Log in</Button>
            <Button variant="primary" className="rounded-full" onClick={onSignUp}>
              Get started
            </Button>
          </div>

          <div className="flex md:hidden items-center gap-1">
            <Button
              variant="icon"
              aria-label={`Switch to ${resolved === "dark" ? "light" : "dark"} mode`}
              onClick={toggle}
            >
              {resolved === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button
              variant="icon"
              aria-label={mobileMenu ? "Close menu" : "Open menu"}
              onClick={() => setMobileMenu((m) => !m)}
            >
              {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenu && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="md:hidden border-b border-line bg-surface-1 px-5 py-4 space-y-3 shadow-[var(--shadow-2)]"
            >
              <button type="button" onClick={() => scrollTo("how-it-works")} className="block w-full text-left py-2 text-[14px] font-medium text-text-1">
                How it works
              </button>
              <button type="button" onClick={() => scrollTo("features")} className="block w-full text-left py-2 text-[14px] font-medium text-text-1">
                Features
              </button>
              <button type="button" onClick={() => scrollTo("faq")} className="block w-full text-left py-2 text-[14px] font-medium text-text-1">
                FAQ
              </button>
              <div className="pt-2 flex flex-col gap-2">
                <Button variant="secondary" onClick={onSignIn}>Log in</Button>
                <Button variant="primary" onClick={onSignUp}>Get started</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero */}
      <section className="relative mx-auto max-w-[1200px] px-5 sm:px-6 pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
              className="inline-flex items-center gap-2 rounded-full border border-accent-line bg-accent-soft px-3 py-1 text-[12px] font-medium text-accent"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Spaced repetition for DSA</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05, ease: EASE_OUT_EXPO }}
              className="font-display text-[clamp(48px,7vw,84px)] leading-[1.02] tracking-[-0.02em] text-text-1 text-balance"
            >
              Solve it once.
              <br />
              Keep it{" "}
              <span className="relative inline-block italic text-accent">
                forever.
                <svg
                  viewBox="0 0 220 18"
                  className="absolute -bottom-1 left-0 w-full h-3 overflow-visible"
                  fill="none"
                  aria-hidden="true"
                >
                  <motion.path
                    d="M3 12 C 60 2, 160 2, 217 11"
                    stroke="var(--accent)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.7, delay: 0.35, ease: "easeOut" }}
                  />
                </svg>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: EASE_OUT_EXPO }}
              className="max-w-[46ch] text-[17px] leading-[1.6] text-text-2 text-pretty"
            >
              Abhyas schedules every problem you solve to come back right before you'd forget it. Open the app, clear today's queue, and walk into interviews with patterns you actually remember.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18, ease: EASE_OUT_EXPO }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <Button
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={onSignUp}
              >
                Start free
              </Button>
              <Button
                variant="secondary"
                size="lg"
                leftIcon={<PlayCircle className="h-4 w-4" />}
                onClick={() => scrollTo("how-it-works")}
              >
                See how it works
              </Button>
            </motion.div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-[12px] text-text-3">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-success" /> Free to use
              </span>
              <span className="inline-flex items-center gap-1.5">
                <WifiOff className="h-3.5 w-3.5 text-accent" /> Works offline as an app
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-text-3" /> Your data stays yours
              </span>
            </div>

            <div className="pt-4 border-t border-line-subtle">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-text-4 mb-2.5">
                Works with
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] font-medium text-text-3 opacity-80">
                {["LeetCode", "GeeksforGeeks", "Codeforces", "HackerRank", "CodeChef", "AtCoder", "InterviewBit"].map((p) => (
                  <span key={p}>{p}</span>
                ))}
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: EASE_OUT_EXPO }}
            className="lg:col-span-6"
          >
            <LivePreview />
          </motion.div>
        </div>
      </section>

      {/* Forgetting Curve */}
      <section className="mx-auto max-w-[1200px] px-5 sm:px-6 py-20 border-t border-line-subtle">
        <div className="max-w-[720px] mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent mb-3">
            Why it works
          </p>
          <h2 className="font-display text-[clamp(32px,4.5vw,52px)] leading-[1.06] tracking-[-0.015em] text-text-1 text-balance">
            You forget 70% within a week.{" "}
            <span className="italic text-text-3">Unless you don't.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <ForgettingCurve />
            <p className="text-[12px] text-text-4 mt-3">
              Illustrative curve based on Ebbinghaus-style forgetting research.
            </p>
          </div>
          <div className="lg:col-span-5 space-y-5">
            {[
              {
                title: "Timed right before you forget",
                body: "Default reviews hit at 3 days, 1 week, 1 month, and 3 months—strengthening recall each cycle.",
              },
              {
                title: "Tune the gaps to your pace",
                body: "Preparing for interviews next month or building slowly over a year? Edit every step directly in your profile.",
              },
              {
                title: "Never wonder what to practice next",
                body: "Open Today and clear your queue in minutes instead of scrolling through hundreds of solved links.",
              },
            ].map((b) => (
              <div key={b.title} className="flex gap-3">
                <div className="mt-0.5 h-5 w-5 rounded-full bg-success-soft text-success flex items-center justify-center shrink-0">
                  <Check className="h-3 w-3 stroke-[3]" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-text-1">{b.title}</h3>
                  <p className="text-[13px] text-text-3 mt-0.5 leading-relaxed">{b.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bento Features */}
      <section id="features" className="mx-auto max-w-[1200px] px-5 sm:px-6 py-20 border-t border-line-subtle">
        <div className="max-w-[720px] mb-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent mb-3">
            Features
          </p>
          <h2 className="font-display text-[clamp(32px,4.5vw,52px)] leading-[1.06] tracking-[-0.015em] text-text-1">
            Everything you need. <span className="italic text-text-3">Nothing you don't.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 md:row-span-2 rounded-[20px] border border-line bg-surface-1 p-6 flex flex-col justify-between gap-6 hover:border-accent-line transition-colors">
            <div>
              <div className="h-10 w-10 rounded-[12px] bg-accent-soft text-accent flex items-center justify-center mb-4">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <h3 className="text-[18px] font-semibold text-text-1">Spaced repetition queue</h3>
              <p className="text-[14px] text-text-3 mt-1.5 max-w-md leading-relaxed">
                A calm daily list built automatically for you. Solve, tick it off, undo if you tapped by mistake, or snooze for tomorrow.
              </p>
            </div>
            <div className="rounded-[14px] border border-line-subtle bg-surface-2 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-medium text-text-1">Binary Tree Level Order</span>
                <RhythmDots count={2} intervals={DEMO_INTERVALS} size="sm" />
              </div>
              <div className="h-px bg-line-subtle" />
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-medium text-text-1">Trapping Rain Water</span>
                <RhythmDots count={3} intervals={DEMO_INTERVALS} size="sm" />
              </div>
              <div className="h-px bg-line-subtle" />
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-medium text-text-1">Course Schedule</span>
                <RhythmDots count={1} intervals={DEMO_INTERVALS} size="sm" />
              </div>
            </div>
          </div>

          <div className="md:col-span-5 rounded-[20px] border border-line bg-surface-1 p-6 hover:border-accent-line transition-colors">
            <div className="h-10 w-10 rounded-[12px] bg-accent-soft text-accent flex items-center justify-center mb-4">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="text-[18px] font-semibold text-text-1">AI Import</h3>
            <p className="text-[14px] text-text-3 mt-1.5 leading-relaxed">
              Paste a screenshot or type problem names. Gemini fills in difficulty, platform, tags, and a concise approach note.
            </p>
          </div>

          <div className="md:col-span-5 rounded-[20px] border border-line bg-surface-1 p-6 hover:border-accent-line transition-colors">
            <div className="h-10 w-10 rounded-[12px] bg-surface-3 text-text-1 flex items-center justify-center mb-4">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <h3 className="text-[18px] font-semibold text-text-1">Custom intervals</h3>
            <p className="text-[14px] text-text-3 mt-1.5 leading-relaxed">
              Your memory, your schedule. Add up to 8 review steps with exact day counts.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[12px]">
              {["3d", "7d", "30d", "90d"].map((d) => (
                <span key={d} className="rounded-[6px] border border-line bg-surface-2 px-2.5 py-1 text-text-2">
                  {d}
                </span>
              ))}
            </div>
          </div>

          <div className="md:col-span-4 rounded-[20px] border border-line bg-surface-1 p-6 hover:border-accent-line transition-colors">
            <div className="h-10 w-10 rounded-[12px] bg-surface-3 text-text-1 flex items-center justify-center mb-4">
              <Search className="h-5 w-5" />
            </div>
            <h3 className="text-[16px] font-semibold text-text-1">Library & filters</h3>
            <p className="text-[13px] text-text-3 mt-1 leading-relaxed">
              Filter by topic, difficulty, platform, or status. Switch between table and grid views anytime.
            </p>
          </div>

          <div className="md:col-span-4 rounded-[20px] border border-line bg-surface-1 p-6 hover:border-accent-line transition-colors">
            <div className="h-10 w-10 rounded-[12px] bg-success-soft text-success flex items-center justify-center mb-4">
              <BarChart3 className="h-5 w-5" />
            </div>
            <h3 className="text-[16px] font-semibold text-text-1">Streaks & heatmap</h3>
            <p className="text-[13px] text-text-3 mt-1 leading-relaxed">
              See your 12-week activity rhythm and current streak without noisy gamification.
            </p>
          </div>

          <div className="md:col-span-4 rounded-[20px] border border-line bg-surface-1 p-6 hover:border-accent-line transition-colors">
            <div className="h-10 w-10 rounded-[12px] bg-surface-3 text-text-1 flex items-center justify-center mb-4">
              <WifiOff className="h-5 w-5" />
            </div>
            <h3 className="text-[16px] font-semibold text-text-1">Offline-ready PWA</h3>
            <p className="text-[13px] text-text-3 mt-1 leading-relaxed">
              Install Abhyas on your phone or desktop for fast, distraction-free daily reviews.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-[1200px] px-5 sm:px-6 py-20 border-t border-line-subtle">
        <div className="max-w-[720px] mb-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent mb-3">
            How it works
          </p>
          <h2 className="font-display text-[clamp(32px,4.5vw,52px)] leading-[1.06] tracking-[-0.015em] text-text-1">
            Four steps to lasting recall.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { num: "01", title: "Log", body: "Add a problem manually, paste a link, or import a screenshot with AI." },
            { num: "02", title: "Schedule", body: "Abhyas queues your 3, 7, 30, and 90-day reviews automatically." },
            { num: "03", title: "Revise", body: "Open Today, re-solve what's due, and tick it off in one click." },
            { num: "04", title: "Retain", body: "Watch your Library fill up with patterns you genuinely own." },
          ].map((s) => (
            <div key={s.num} className="rounded-[16px] border border-line bg-surface-1 p-5 space-y-2">
              <span className="font-display text-[36px] leading-none text-accent">{s.num}</span>
              <h3 className="text-[16px] font-semibold text-text-1 pt-1">{s.title}</h3>
              <p className="text-[13px] text-text-3 leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Strip */}
      <section className="mx-auto max-w-[1200px] px-5 sm:px-6 py-12 border-t border-line-subtle">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="font-display text-[40px] sm:text-[52px] leading-none text-text-1 tabular-nums">4</p>
            <p className="text-[12px] text-text-3 mt-2">Default review gaps</p>
          </div>
          <div>
            <p className="font-display text-[40px] sm:text-[52px] leading-none text-text-1 tabular-nums">9</p>
            <p className="text-[12px] text-text-3 mt-2">Coding platforms</p>
          </div>
          <div>
            <p className="font-display text-[40px] sm:text-[52px] leading-none text-text-1 tabular-nums">69</p>
            <p className="text-[12px] text-text-3 mt-2">DSA topic tags</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-[720px] px-5 sm:px-6 py-20 border-t border-line-subtle">
        <h2 className="font-display text-[clamp(32px,4.5vw,44px)] leading-[1.08] text-text-1 text-center mb-10">
          Common questions
        </h2>
        <div className="divide-y divide-line border-y border-line">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-medium text-text-1 hover:text-accent transition-colors cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-text-3 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="pb-4 text-[14px] text-text-3 leading-relaxed">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-[1200px] px-5 sm:px-6 pb-20">
        <div className="relative overflow-hidden rounded-[24px] border border-line bg-surface-1 px-6 py-16 text-center abhyas-wash abhyas-grain">
          <h2 className="font-display text-[clamp(34px,5vw,56px)] leading-[1.06] text-text-1 text-balance">
            Make your practice <span className="italic text-accent">stick.</span>
          </h2>
          <p className="mt-3 max-w-md mx-auto text-[15px] text-text-3">
            Create a free account and start building a coding memory you can count on.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" size="lg" onClick={onSignUp}>
              Create your free account
            </Button>
            <Button variant="ghost" size="lg" onClick={onSignIn}>
              Log in
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line-subtle bg-surface-1/40">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-text-3">
          <div className="flex items-center gap-3">
            <Logo markSize={22} showWordmark={false} />
            <span>© {new Date().getFullYear()} Abhyas · Made with ♥ by Veer Pal Singh</span>
          </div>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => scrollTo("features")} className="hover:text-text-1 cursor-pointer">
              Features
            </button>
            <button type="button" onClick={() => scrollTo("faq")} className="hover:text-text-1 cursor-pointer">
              FAQ
            </button>
            <button
              type="button"
              onClick={toggle}
              className="hover:text-text-1 cursor-pointer"
            >
              {resolved === "dark" ? "Light mode" : "Dark mode"}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
