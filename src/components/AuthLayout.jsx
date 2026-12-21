// src/components/AuthLayout.jsx
import React, { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Logo } from "../ui/Logo";
import { RhythmDots } from "../ui/RhythmDots";
import { Button } from "../ui/Button";

export function AuthLayout({ onBack, children }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onBack?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onBack]);

  return (
    <div className="min-h-[100dvh] bg-bg text-text-2 grid grid-cols-1 lg:grid-cols-12 relative">
      {/* Left Brand Panel (desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between p-10 bg-surface-1 border-r border-line relative overflow-hidden abhyas-wash">
        <div className="absolute inset-0 abhyas-auth-grid pointer-events-none" aria-hidden="true" />
        <div className="relative z-10">
          <Logo />
        </div>
        <div className="relative z-10 space-y-6 max-w-sm">
          <p className="font-display text-[44px] leading-[1.08] tracking-[-0.015em] text-text-1 text-balance">
            Practice is the only <span className="italic text-accent">shortcut.</span>
          </p>
          <p className="text-[14px] text-text-3 leading-relaxed">
            Log what you solve, review right before you'd forget, and keep every pattern sharp for interviews.
          </p>
          <div className="pt-2">
            <RhythmDots
              count={3}
              intervals={[{ days: 3 }, { days: 7 }, { days: 30 }, { days: 90 }]}
              size="lg"
              showLabels
            />
          </div>
        </div>
        <p className="relative z-10 text-[12px] text-text-4">
          Abhyas · Practice once. Remember always.
        </p>
      </aside>

      {/* Right Form Panel */}
      <main className="lg:col-span-7 flex flex-col min-h-[100dvh] px-5 sm:px-8 py-6">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={onBack}
          >
            Back
          </Button>
          <div className="lg:hidden">
            <Logo markSize={24} />
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center py-8">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
      </main>
    </div>
  );
}

export function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M22.56 12.25C22.56 11.45 22.49 10.68 22.36 9.92H12V14.45H18.02C17.73 15.99 16.96 17.34 15.81 18.22V21.09H19.83C21.66 19.43 22.56 16.97 22.56 12.25Z" fill="#4285F4" />
      <path d="M12 23C14.97 23 17.45 22.04 19.28 20.39L15.81 18.22C14.75 18.93 13.45 19.33 12 19.33C9.12 19.33 6.66 17.44 5.79 14.9H1.77V17.78C3.6 21.14 7.48 23 12 23Z" fill="#34A853" />
      <path d="M5.79 14.9C5.54 14.17 5.4 13.38 5.4 12.5C5.4 11.62 5.54 10.83 5.79 10.1H1.77C0.94 11.64 0.5 13.45 0.5 15.3C0.5 17.15 0.94 18.96 1.77 20.5L5.79 17.72V14.9Z" fill="#FBBC05" />
      <path d="M12 5.67C13.55 5.67 14.9 6.18 15.99 7.2L19.36 3.82C17.45 1.93 14.97 1 12 1C7.48 1 3.6 3.86 1.77 7.22L5.79 10.1C6.66 7.56 9.12 5.67 12 5.67Z" fill="#EA4335" />
    </svg>
  );
}

