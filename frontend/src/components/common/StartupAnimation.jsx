import React, { useState, useEffect } from 'react';
import { Shield } from 'lucide-react';

export default function StartupAnimation({ onComplete, isReady = false }) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setProgress(100);
      setExiting(true);
      const timer = setTimeout(() => {
        if (onComplete) onComplete();
      }, 150);
      return () => clearTimeout(timer);
    }

    const duration = isReady ? 700 : 1000;
    const startTime = performance.now();
    let animFrame;
    let exitTimer;

    const updateProgress = (currentTime) => {
      const pct = Math.min(100, Math.round(((currentTime - startTime) / duration) * 100));
      setProgress(pct);

      if (pct < 100) {
        animFrame = requestAnimationFrame(updateProgress);
      } else {
        setExiting(true);
        exitTimer = setTimeout(() => {
          if (onComplete) onComplete();
        }, 200);
      }
    };

    animFrame = requestAnimationFrame(updateProgress);

    return () => {
      cancelAnimationFrame(animFrame);
      clearTimeout(exitTimer);
    };
  }, [onComplete, isReady]);

  return (
    <div
      role="status"
      aria-label="EDPS is starting"
      className={`fixed inset-0 z-[999] flex flex-col items-center justify-center p-6 bg-[#F7F5EF] dark:bg-[#131615] text-[#252525] dark:text-[#EBE8E1] transition-opacity duration-200 ease-out font-sans ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(23,74,58,0.06)_0%,transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(116,213,164,0.06)_0%,transparent_70%)] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-[#174A3A] dark:bg-[#1E5846] text-white flex items-center justify-center shadow-lg border-2 border-[#235847] dark:border-[#2F6B57]">
          <Shield className="w-10 h-10 sm:w-12 sm:h-12 text-[#FAF9F5] stroke-[2.2]" />
        </div>

        <h1 className="mt-5 text-2xl sm:text-3xl font-black tracking-tight text-[#252525] dark:text-white">
          EDPS
        </h1>
        <p className="mt-1 text-xs sm:text-sm font-semibold text-[#174A3A] dark:text-[#74D5A4]">
          Educational Data Prediction System
        </p>

        <div className="mt-7 w-40 sm:w-52">
          <div className="h-1.5 w-full bg-[#E5E1D8] dark:bg-[#2C3330] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#174A3A] to-[#2F6B57] dark:from-[#74D5A4] dark:to-[#499E81] rounded-full transition-all duration-150 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
