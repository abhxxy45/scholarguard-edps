import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import Floating3DObject from '../animation/Floating3DObject';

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
      className={`fixed inset-0 z-[999] flex flex-col items-center justify-center p-6 bg-[#F7F5F5] text-[#171717] transition-opacity duration-200 ease-out font-sans ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* 3D Floating Object Background */}
      <div className="absolute inset-0 overflow-hidden">
        <Floating3DObject object="graduation-cap" color="#6D001A" intensity={0.3} speed={1} size={200} className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      </div>

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(109,0,26,0.04)_0%,transparent_70%)] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: 'spring', stiffness: 300, damping: 30 }}
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-[#6D001A] text-white flex items-center justify-center shadow-lg border-2 border-[#850020]/30 mb-4"
        >
          <Shield className="w-10 h-10 sm:w-12 sm:h-12 text-[#F8E9ED] stroke-[2.2]" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-5 text-2xl sm:text-3xl font-black tracking-tight text-[#171717]"
        >
          EDPS
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-1 text-xs sm:text-sm font-semibold text-[#6D001A]"
        >
          Educational Data Prediction System
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-7 w-40 sm:w-52"
        >
          <div className="h-1.5 w-full bg-[#E5E5E5] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#6D001A] to-[#850020] rounded-full transition-all duration-150 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
