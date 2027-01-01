import React from 'react';
import { Shield } from 'lucide-react';

/**
 * Reusable institutional loading indicator for EDPS.
 * Fast, subtle, accessible, and aligned with academic branding.
 */
export default function LoadingSpinner({
  size = 'md', // 'sm' | 'md' | 'lg' | 'fullscreen'
  message = 'Loading academic records...',
  subtle = false,
  className = ''
}) {
  if (size === 'fullscreen') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F7F5F5] dark:bg-[#131614] backdrop-blur-xs transition-colors duration-200"
      >
        <div className="flex flex-col items-center p-8 bg-white dark:bg-[#1C221D] border border-[#E5E5E5] dark:border-[#2C352E] rounded-2xl shadow-sm text-center max-w-sm w-full mx-4">
          <div className="relative w-12 h-12 mb-4">
            <div className="w-12 h-12 rounded-full border-2 border-[#E5E5E5] dark:border-[#2C352E] border-t-[#6D001A] dark:border-t-[#387D63] animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center text-[#6D001A] dark:text-[#387D63]">
              <Shield className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-sm font-bold text-[#171717] dark:text-[#E8E6DF] mb-1">
            Early Dropout Prediction System
          </h3>
          <p className="text-xs text-[#666666] dark:text-[#9FA69F]">
            {message}
          </p>
        </div>
      </div>
    );
  }

  if (subtle) {
    return (
      <div role="status" className={`inline-flex items-center space-x-2 text-xs text-[#666666] dark:text-[#9FA69F] ${className}`}>
        <div className="w-4 h-4 rounded-full border-2 border-[#E5E5E5] dark:border-[#2C352E] border-t-[#6D001A] dark:border-t-[#387D63] animate-spin shrink-0" />
        {message && <span>{message}</span>}
      </div>
    );
  }

  const spinnerSizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-7 h-7 border-2',
    lg: 'w-10 h-10 border-3'
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center py-6 px-4 text-center ${className}`}
    >
      <div
        className={`${spinnerSizes[size] || spinnerSizes.md} rounded-full border-[#E5E5E5] dark:border-[#2C352E] border-t-[#6D001A] dark:border-t-[#387D63] animate-spin mb-2`}
      />
      {message && (
        <p className="text-xs font-medium text-[#666666] dark:text-[#9FA69F] tracking-wide">
          {message}
        </p>
      )}
    </div>
  );
}


