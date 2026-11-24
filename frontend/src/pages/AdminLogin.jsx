import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/axiosClient';
import {
  Shield,
  User,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  Loader2,
  ArrowLeft,
  KeyRound,
  X
} from 'lucide-react';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { loginAdmin } = useAuth();

  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Password reset modal states
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState(null);
  const [forgotError, setForgotError] = useState(null);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!loginId.trim() || !password) {
      setError('Please provide your Administrative Login ID and Password.');
      return;
    }

    setLoading(true);
    setError(null);

    const result = await loginAdmin(loginId, password);
    setLoading(false);

    if (result.success) {
      navigate('/admin', { replace: true });
    } else {
      setError(result.error);
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail) {
      setForgotError('Please enter your registered institutional email.');
      return;
    }
    setForgotLoading(true);
    setForgotError(null);
    setForgotMessage(null);

    try {
      const res = await apiClient.post('/auth/forgot-password', { email: forgotEmail });
      setForgotMessage(res.data.message);
      if (res.data.resetToken) {
        setResetToken(res.data.resetToken);
      }
    } catch (err) {
      setForgotError(err.response?.data?.message || 'Failed to request password reset token.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setForgotError('Password must be at least 6 characters long.');
      return;
    }
    setForgotLoading(true);
    setForgotError(null);

    try {
      const res = await apiClient.post('/auth/reset-password', {
        token: resetToken,
        newPassword: newPassword,
      });
      setResetSuccess(true);
      setForgotMessage(res.data.message || 'Password updated successfully!');
      setPassword(newPassword);
    } catch (err) {
      setForgotError(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#131615] text-[#252525] dark:text-[#EBE8E1] flex flex-col justify-center py-10 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-200">
      {/* Top back navigation */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0 mb-4">
        <Link
          to="/"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#73716B] dark:text-[#9DA39F] hover:text-[#174A3A] dark:hover:text-[#74D5A4] transition-colors no-underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Institutional Portal</span>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center px-4 sm:px-0">
        {/* Admin Icon Badge */}
        <div className="flex justify-center mb-3">
          <div className="w-14 h-14 rounded-2xl bg-[#174A3A] dark:bg-[#204E3E] text-white flex items-center justify-center shadow-xs border border-[#11382C]">
            <Shield className="w-7 h-7 text-[#FAF9F5]" />
          </div>
        </div>

        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#EBF2EE] dark:bg-[#1A3329] border border-[#D5E3DB] dark:border-[#2C5242] text-[#174A3A] dark:text-[#74D5A4] text-xs font-bold uppercase tracking-wider mb-2">
          <span>Institutional Governance</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#252525] dark:text-white tracking-tight">
          Admin Portal Login
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#73716B] dark:text-[#9DA39F]">
          System administrator credentials and governance access
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-sm rounded-2xl p-6 sm:p-8">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FAF0F0] dark:bg-[#3D1E1E] border border-[#EABBBB] dark:border-[#6B2F2F] text-[#B84A4A] dark:text-[#FFA3A3] flex items-start space-x-2.5 text-xs">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <div className="flex-1 font-medium">{error}</div>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Login ID */}
            <div>
              <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] uppercase tracking-wider mb-1.5">
                Admin Login ID
              </label>
              <div className="relative rounded-lg">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#73716B] dark:text-[#8C938E]">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="e.g. admin"
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-white dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-[#EBE8E1] placeholder-[#B8B0A2] dark:placeholder-[#666B67] focus:border-[#174A3A] dark:focus:border-[#74D5A4] transition-all"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotModal(true);
                    setForgotError(null);
                    setForgotMessage(null);
                    setResetSuccess(false);
                    setResetToken('');
                  }}
                  className="text-xs font-medium text-[#D97757] hover:text-[#C66242] transition-colors"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative rounded-lg">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#73716B] dark:text-[#8C938E]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-10 py-2.5 bg-white dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-[#EBE8E1] placeholder-[#B8B0A2] dark:placeholder-[#666B67] focus:border-[#174A3A] dark:focus:border-[#74D5A4] transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#73716B] dark:text-[#8C938E] hover:text-[#252525] dark:hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#174A3A] hover:bg-[#123A2E] dark:bg-[#2D725B] dark:hover:bg-[#388B6F] border border-[#11382C] dark:border-[#2D725B] shadow-xs hover:shadow-md transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Authenticating Administrator...</span>
                  </>
                ) : (
                  <>
                    <span>Enter Governance Console</span>
                    <ArrowRight className="w-4 h-4 text-[#C2D9CD]" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Alternative Portals */}
          <div className="mt-5 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330] flex flex-wrap items-center justify-between text-xs text-[#73716B] dark:text-[#9DA39F] gap-2">
            <span>Student or Faculty?</span>
            <div className="flex items-center space-x-3">
              <Link
                to="/login/student"
                className="font-semibold text-[#2F6B57] dark:text-[#74D5A4] hover:underline no-underline"
              >
                Student Login
              </Link>
              <span className="text-[#C5BFB2]">•</span>
              <Link
                to="/login/faculty"
                className="font-semibold text-[#D97757] hover:text-[#C66242] transition-colors no-underline"
              >
                Faculty Login
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#10352A]/60 backdrop-blur-xs">
          <div className="max-w-md w-full p-6 shadow-xl relative bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl">
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] text-[#174A3A] dark:text-[#74D5A4] flex items-center justify-center">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#252525] dark:text-white">Reset Account Password</h3>
                <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">Institutional recovery token</p>
              </div>
            </div>

            {forgotError && (
              <div className="mb-4 p-3 rounded-lg bg-[#FAF0F0] dark:bg-[#3D1E1E] border border-[#EABBBB] dark:border-[#6B2F2F] text-[#B84A4A] dark:text-[#FFA3A3] text-xs">
                {forgotError}
              </div>
            )}
            {forgotMessage && (
              <div className="mb-4 p-3 rounded-lg bg-[#F0F5F2] dark:bg-[#1C3328] border border-[#C2D9CD] dark:border-[#2F5A45] text-[#2F6B57] dark:text-[#74D5A4] text-xs">
                {forgotMessage}
              </div>
            )}

            {!resetToken ? (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] mb-1">
                    Registered Email Address
                  </label>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="e.g. admin@edps.institution.edu"
                    className="w-full text-xs p-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#151817] text-[#252525] dark:text-[#EBE8E1]"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#174A3A] hover:bg-[#123A2E] dark:bg-[#2D725B] shadow-xs disabled:opacity-50"
                >
                  {forgotLoading ? 'Requesting Token...' : 'Generate Reset Token'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] mb-1">
                    Reset Token
                  </label>
                  <input
                    type="text"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] font-mono bg-[#FAF9F5] dark:bg-[#232926] text-[#252525] dark:text-[#EBE8E1]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] mb-1">
                    New Password (Min 6 chars)
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs p-2.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#151817] text-[#252525] dark:text-[#EBE8E1]"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#174A3A] hover:bg-[#123A2E] dark:bg-[#2D725B] shadow-xs disabled:opacity-50"
                >
                  {forgotLoading ? 'Updating Password...' : 'Save New Password & Sign In'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
