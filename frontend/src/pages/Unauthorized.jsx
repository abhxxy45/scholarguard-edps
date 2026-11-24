import React from 'react';
import { ShieldAlert, ArrowLeft, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Unauthorized() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const getRoleDashboard = () => {
    if (user?.role === 'ADMIN') return '/admin';
    if (user?.role === 'FACULTY') return '/faculty';
    if (user?.role === 'STUDENT') return '/student';
    return '/';
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#252525] flex flex-col justify-center items-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl p-8 border border-[#E5E1D8] shadow-sm text-center">
        <div className="w-16 h-16 rounded-xl bg-[#FAF0F0] text-[#B84A4A] flex items-center justify-center mx-auto mb-4 border border-[#F0D5D5]">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <span className="text-xs font-bold uppercase tracking-wider text-[#B84A4A] bg-[#FAF0F0] px-3 py-1 rounded-full border border-[#F0D5D5]">
          403 Forbidden
        </span>

        <h1 className="text-2xl font-bold text-[#252525] mt-4">
          Access Restricted
        </h1>

        <p className="text-xs text-[#73716B] mt-2 leading-relaxed">
          Your current institutional account role <code className="bg-[#FAF9F5] text-[#174A3A] border border-[#E5E1D8] font-bold px-1.5 py-0.5 rounded font-mono">{user?.role || 'ANONYMOUS'}</code> does not have authorization to view this protected academic portal.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to={getRoleDashboard()}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-2.5 bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold rounded-lg shadow-sm transition-colors no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go to My Portal</span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-white hover:bg-[#FAF9F5] text-[#252525] border border-[#E5E1D8] text-xs font-semibold rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4 text-[#D97757]" />
            <span>Sign In with Another Account</span>
          </button>
        </div>
      </div>
    </div>
  );
}
