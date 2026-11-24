import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useServerConfig } from '../context/ServerConfigContext';
import apiClient from '../api/axiosClient';
import {
  GraduationCap,
  Award,
  Shield,
  User,
  Hash,
  BadgeCheck,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowRight,
  Loader2,
  KeyRound,
  X,
  Settings,
  Wifi,
  WifiOff,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';

export default function Login({ defaultRole = null }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, user, loginStudent, loginFaculty, loginAdmin } = useAuth();

  // If already authenticated, redirect immediately to the appropriate role dashboard
  useEffect(() => {
    if (isAuthenticated && user?.role) {
      if (user.role === 'ADMIN') navigate('/admin', { replace: true });
      else if (user.role === 'FACULTY') navigate('/faculty', { replace: true });
      else if (user.role === 'STUDENT') navigate('/student', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  // Determine active role tab: 'STUDENT' | 'FACULTY' | 'ADMIN'
  const queryRole = searchParams.get('role')?.toUpperCase();
  const pathRole = location.pathname.includes('faculty')
    ? 'FACULTY'
    : location.pathname.includes('admin')
    ? 'ADMIN'
    : location.pathname.includes('student')
    ? 'STUDENT'
    : null;

  const [activeRole, setActiveRole] = useState(() => {
    return defaultRole || pathRole || queryRole || 'STUDENT';
  });

  // Role Form States
  // 1. Student: Full Name + Roll Number
  const [studentFullName, setStudentFullName] = useState('');
  const [studentRollNumber, setStudentRollNumber] = useState('');

  // 2. Faculty: Full Name + Faculty ID Number
  const [facultyFullName, setFacultyFullName] = useState('');
  const [facultyIdNumber, setFacultyIdNumber] = useState('');

  // 3. Admin: Login ID + Password
  const [adminLoginId, setAdminLoginId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Forgot Password Modal state (for admin/governance recovery)
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState(null);
  const [forgotError, setForgotError] = useState(null);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const { config, connectionStatus, isLoading: configLoading, isConnecting, connectionError, connect, checkConnection, clearError, isConfigured } = useServerConfig();
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [serverIP, setServerIP] = useState(config.ip || '');
  const [serverPort, setServerPort] = useState(config.port || 8081);

  const handleRoleChange = (role) => {
    setActiveRole(role);
    setError(null);
  };

  // Submit Handler for all 3 roles
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    let result = null;

    if (activeRole === 'STUDENT') {
      if (!studentFullName.trim() || !studentRollNumber.trim()) {
        setError('Please provide both your Full Name and institutional Roll Number.');
        setLoading(false);
        return;
      }
      result = await loginStudent(studentFullName, studentRollNumber);
      if (result.success) {
        navigate('/student', { replace: true });
        return;
      }
    } else if (activeRole === 'FACULTY') {
      if (!facultyFullName.trim() || !facultyIdNumber.trim()) {
        setError('Please provide both your Full Name and institutional Faculty ID Number.');
        setLoading(false);
        return;
      }
      result = await loginFaculty(facultyFullName, facultyIdNumber);
      if (result.success) {
        navigate('/faculty', { replace: true });
        return;
      }
    } else if (activeRole === 'ADMIN') {
      if (!adminLoginId.trim() || !adminPassword) {
        setError('Please provide your Administrative Login ID and Password.');
        setLoading(false);
        return;
      }
      result = await loginAdmin(adminLoginId, adminPassword);
      if (result.success) {
        navigate('/admin', { replace: true });
        return;
      }
    }

    setLoading(false);
    if (result && !result.success) {
      setError(result.error);
    }
  };

  // Password reset handlers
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
      setForgotMessage(res.data.message || 'Password updated successfully!');
      setAdminPassword(newPassword);
    } catch (err) {
      setForgotError(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#131615] text-[#252525] dark:text-[#EBE8E1] flex flex-col justify-center py-10 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-200 font-sans selection:bg-[#EBF2EE] selection:text-[#174A3A]">
      {/* Background Institutional Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(23,74,58,0.04)_0%,transparent_60%)] dark:bg-[radial-gradient(circle_at_top,rgba(116,213,164,0.03)_0%,transparent_60%)] pointer-events-none" />

      {/* Header Emblem & Title */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center px-4 sm:px-0">
        <div className="flex justify-center mb-3 relative">
          <div className="w-14 h-14 rounded-2xl bg-[#174A3A] dark:bg-[#1E5846] text-white flex items-center justify-center shadow-md border border-[#235847] dark:border-[#2F6B57]">
            <Shield className="w-7 h-7 text-[#FAF9F5] stroke-[2.2]" />
          </div>
          <button
            type="button"
            onClick={() => {
              setServerIP(config.ip || '');
              setServerPort(config.port || 8081);
              clearError();
              setShowServerConfig(true);
            }}
            className="absolute right-0 top-1/2 -translate-y-1/2 p-2 rounded-lg text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors"
            aria-label="Server Configuration"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-[#252525] dark:text-white tracking-tight">
          Sign In
        </h1>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] shadow-sm rounded-2xl p-6 sm:p-8">
          {/* Role Switcher Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] mb-5">
            <button
              type="button"
              onClick={() => handleRoleChange('STUDENT')}
              className={`flex items-center justify-center space-x-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeRole === 'STUDENT'
                  ? 'bg-[#2F6B57] text-white shadow-xs'
                  : 'text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Student</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange('FACULTY')}
              className={`flex items-center justify-center space-x-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeRole === 'FACULTY'
                  ? 'bg-[#D97757] text-white shadow-xs'
                  : 'text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Faculty</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange('ADMIN')}
              className={`flex items-center justify-center space-x-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeRole === 'ADMIN'
                  ? 'bg-[#174A3A] text-white shadow-xs'
                  : 'text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white'
              }`}
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Admin</span>
            </button>
          </div>

          {/* Error Message Banner */}
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FAF0F0] dark:bg-[#3D1E1E] border border-[#EABBBB] dark:border-[#6B2F2F] text-[#B84A4A] dark:text-[#FFA3A3] flex items-start space-x-2.5 text-xs">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <div className="flex-1 font-medium">{error}</div>
            </div>
          )}

          {/* Form */}
          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* 1. STUDENT LOGIN FORM */}
            {activeRole === 'STUDENT' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] uppercase tracking-wider mb-1.5">
                    Student Full Name
                  </label>
                  <div className="relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#73716B] dark:text-[#8C938E]">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={studentFullName}
                      onChange={(e) => setStudentFullName(e.target.value)}
                      placeholder="e.g. Rahul Verma"
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-white dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-[#EBE8E1] placeholder-[#B8B0A2] dark:placeholder-[#666B67] focus:border-[#2F6B57] dark:focus:border-[#74D5A4] transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] uppercase tracking-wider mb-1.5">
                    Roll Number
                  </label>
                  <div className="relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#73716B] dark:text-[#8C938E]">
                      <Hash className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={studentRollNumber}
                      onChange={(e) => setStudentRollNumber(e.target.value)}
                      placeholder="e.g. CS-A-01 or CS401"
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-white dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs font-mono text-[#252525] dark:text-[#EBE8E1] placeholder-[#B8B0A2] dark:placeholder-[#666B67] focus:border-[#2F6B57] dark:focus:border-[#74D5A4] transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#2F6B57] hover:bg-[#235343] dark:bg-[#3B826A] dark:hover:bg-[#499E81] border border-[#235343] dark:border-[#3B826A] shadow-xs hover:shadow-md transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>Verifying Student Identity...</span>
                      </>
                    ) : (
                      <>
                        <span>Enter Student Portal</span>
                        <ArrowRight className="w-4 h-4 text-[#C2D9CD]" />
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

            {/* 2. FACULTY LOGIN FORM */}
            {activeRole === 'FACULTY' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] uppercase tracking-wider mb-1.5">
                    Faculty Full Name
                  </label>
                  <div className="relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#73716B] dark:text-[#8C938E]">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={facultyFullName}
                      onChange={(e) => setFacultyFullName(e.target.value)}
                      placeholder="e.g. Dr. Rajesh Iyer"
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-white dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-[#EBE8E1] placeholder-[#B8B0A2] dark:placeholder-[#666B67] focus:border-[#D97757] dark:focus:border-[#FFA382] transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] uppercase tracking-wider mb-1.5">
                    Faculty ID Number
                  </label>
                  <div className="relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#73716B] dark:text-[#8C938E]">
                      <BadgeCheck className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={facultyIdNumber}
                      onChange={(e) => setFacultyIdNumber(e.target.value)}
                      placeholder="e.g. F001"
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-white dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs font-mono text-[#252525] dark:text-[#EBE8E1] placeholder-[#B8B0A2] dark:placeholder-[#666B67] focus:border-[#D97757] dark:focus:border-[#FFA382] transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#D97757] hover:bg-[#C46040] dark:bg-[#E08569] dark:hover:bg-[#E69378] border border-[#BF6345] dark:border-[#E08569] shadow-xs hover:shadow-md transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>Verifying Faculty Credentials...</span>
                      </>
                    ) : (
                      <>
                        <span>Enter Faculty Portal</span>
                        <ArrowRight className="w-4 h-4 text-[#FAF9F5]" />
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

            {/* 3. ADMIN LOGIN FORM */}
            {activeRole === 'ADMIN' && (
              <>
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
                      value={adminLoginId}
                      onChange={(e) => setAdminLoginId(e.target.value)}
                      placeholder="e.g. admin"
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-white dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-[#EBE8E1] placeholder-[#B8B0A2] dark:placeholder-[#666B67] focus:border-[#174A3A] dark:focus:border-[#74D5A4] transition-all"
                      required
                    />
                  </div>
                </div>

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
                      type={showAdminPassword ? 'text' : 'password'}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      className="block w-full pl-10 pr-10 py-2.5 bg-white dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-[#EBE8E1] placeholder-[#B8B0A2] dark:placeholder-[#666B67] focus:border-[#174A3A] dark:focus:border-[#74D5A4] transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPassword(!showAdminPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#73716B] dark:text-[#8C938E] hover:text-[#252525] dark:hover:text-white"
                    >
                      {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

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
              </>
            )}
          </form>
        </div>
      </div>

      {/* Server Configuration Modal */}
      {showServerConfig && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto bg-[#10352A]/60 backdrop-blur-xs">
          <div className="max-w-sm w-full p-5 shadow-xl relative bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl my-4 animate-fade-in-up">
            <button
              onClick={() => setShowServerConfig(false)}
              className="absolute top-3 right-3 text-[#73716B] hover:text-[#252525] dark:hover:text-white"
              aria-label="Close server configuration"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] text-[#174A3A] dark:text-[#74D5A4] flex items-center justify-center">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#252525] dark:text-white">Server Configuration</h3>
                <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">Backend connection settings</p>
              </div>
            </div>

            {connectionError && (
              <div className="mb-4 p-3 rounded-lg bg-[#FAF0F0] dark:bg-[#3D1E1E] border border-[#EABBBB] dark:border-[#6B2F2F] text-[#B84A4A] dark:text-[#FFA3A3] text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <div className="flex-1">{connectionError}</div>
              </div>
            )}

            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] mb-1">
                  Server IP Address
                </label>
                <div className="relative rounded-lg">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#73716B] dark:text-[#8C938E]">
                    <Wifi className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={serverIP}
                    onChange={(e) => setServerIP(e.target.value)}
                    placeholder="e.g. 10.22.7.241"
                    className="block w-full pl-10 pr-3.5 py-2.5 bg-white dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-[#EBE8E1] placeholder-[#B8B0A2] dark:placeholder-[#666B67] focus:border-[#2F6B57] dark:focus:border-[#74D5A4] transition-all font-mono"
                    required
                    autoComplete="off"
                    disabled={isConnecting || configLoading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] mb-1">
                  API Port
                </label>
                <div className="relative rounded-lg">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#73716B] dark:text-[#8C938E]">
                    <Hash className="w-4 h-4" />
                  </div>
                  <input
                    type="number"
                    value={serverPort}
                    onChange={(e) => setServerPort(parseInt(e.target.value) || 8081)}
                    placeholder="8081"
                    min="1"
                    max="65535"
                    className="block w-full pl-10 pr-3.5 py-2.5 bg-white dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl text-xs text-[#252525] dark:text-[#EBE8E1] placeholder-[#B8B0A2] dark:placeholder-[#666B67] focus:border-[#2F6B57] dark:focus:border-[#74D5A4] transition-all font-mono"
                    required
                    disabled={isConnecting || configLoading}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 text-xs">
                {connectionStatus === 'connected' && (
                  <>
                    <CheckCircle className="w-3.5 h-3.5 text-[#2F6B57] dark:text-[#74D5A4]" />
                    <span className="text-[#2F6B57] dark:text-[#74D5A4] font-medium">Connected</span>
                  </>
                )}
                {connectionStatus === 'connecting' && (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D97757]" />
                    <span className="text-[#D97757] font-medium">Connecting...</span>
                  </>
                )}
                {connectionStatus === 'checking' && (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#73716B]" />
                    <span className="text-[#73716B] font-medium">Checking...</span>
                  </>
                )}
                {connectionStatus === 'disconnected' && (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-[#B84A4A]" />
                    <span className="text-[#B84A4A] font-medium">Disconnected</span>
                  </>
                )}
                {connectionStatus === 'not_configured' && (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-[#73716B]" />
                    <span className="text-[#73716B] font-medium">Not configured</span>
                  </>
                )}
                {connectionStatus === 'failed' && (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 text-[#B84A4A]" />
                    <span className="text-[#B84A4A] font-medium">Connection failed</span>
                  </>
                )}
              </div>
              {isConfigured && config.ip && (
                <span className="text-xs text-[#73716B] dark:text-[#9DA39F] font-mono bg-[#FAF9F5] dark:bg-[#232926] px-2 py-1 rounded">
                  {config.ip}:{config.port}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                const success = connect(serverIP, serverPort);
                if (success) {
                  setShowServerConfig(false);
                }
              }}
              disabled={isConnecting || configLoading || !serverIP.trim()}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#174A3A] hover:bg-[#123A2E] dark:bg-[#2D725B] dark:hover:bg-[#388B6F] border border-[#11382C] dark:border-[#2D725B] shadow-xs hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center space-x-2"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <span>Connect to Server</span>
                  <ArrowRight className="w-4 h-4 text-[#C2D9CD]" />
                </>
              )}
            </button>

            <p className="text-center text-xs text-[#73716B] dark:text-[#9DA39F] mt-3">
              Private IPv4 only (10.x, 172.16-31.x, 192.168.x, 127.0.0.1)
            </p>
          </div>
        </div>
      )}

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto bg-[#10352A]/60 backdrop-blur-xs">
          <div className="max-w-md w-full p-6 shadow-xl relative bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl my-4">
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 text-[#73716B] hover:text-[#252525] dark:hover:text-white"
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
