import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, ArrowLeft, Home, LayoutDashboard } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const getDashboardRoute = () => {
    if (!user || !user.role) return '/';
    if (user.role === 'ADMIN') return '/admin';
    if (user.role === 'FACULTY') return '/faculty';
    if (user.role === 'STUDENT') return '/student';
    return '/';
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#131615] text-[#252525] dark:text-[#EBE8E1] flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 py-12 transition-colors duration-200">
      <div className="max-w-md w-full text-center space-y-6 bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-8 sm:p-10 shadow-sm">
        {/* Institutional Emblem */}
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-xl bg-[#174A3A] dark:bg-[#204E3E] text-white flex items-center justify-center shadow-xs">
            <Shield className="w-7 h-7 text-[#FAF9F5]" />
          </div>
        </div>

        {/* 404 Badge & Heading */}
        <div>
          <span className="inline-block px-3 py-1 rounded-md text-xs font-mono font-bold uppercase tracking-wider bg-[#F0F5F2] dark:bg-[#204033] text-[#174A3A] dark:text-[#74D5A4] border border-[#C2D9CD] dark:border-[#33604C] mb-3">
            Error 404 • Resource Not Found
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#252525] dark:text-white">
            Page Not Found
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#73716B] dark:text-[#9DA39F] leading-relaxed">
            The requested institutional path does not exist or has been relocated within the Early Dropout Prediction System.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#232926] text-xs font-semibold text-[#252525] dark:text-[#EBE8E1] hover:bg-[#EFECE2] dark:hover:bg-[#2C3330] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#73716B] dark:text-[#9DA39F]" />
            <span>Go Back</span>
          </button>

          {isAuthenticated ? (
            <Link
              to={getDashboardRoute()}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-lg bg-[#174A3A] hover:bg-[#1E5846] dark:bg-[#2D725B] dark:hover:bg-[#388B6F] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer no-underline"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Return to Dashboard</span>
            </Link>
          ) : (
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-lg bg-[#174A3A] hover:bg-[#1E5846] dark:bg-[#2D725B] dark:hover:bg-[#388B6F] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer no-underline"
            >
              <Home className="w-4 h-4" />
              <span>Institutional Landing</span>
            </Link>
          )}
        </div>

        {/* Footer note */}
        <div className="pt-4 border-t border-[#E5E1D8] dark:border-[#2C3330] text-[11px] text-[#73716B] dark:text-[#7A827D]">
          Early Dropout Prediction System (EDPS) • Academic Governance
        </div>
      </div>
    </div>
  );
}
