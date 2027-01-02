import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useServerConfig } from '../context/ServerConfigContext';
import apiClient from '../api/axiosClient';
import { motion } from 'framer-motion';
import Login3DScene from '../components/animation/Login3DScene';
import TiltCard3D from '../components/animation/TiltCard';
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

  useEffect(() => {
    if (isAuthenticated && user?.role) {
      if (user.role === 'ADMIN') navigate('/admin', { replace: true });
      else if (user.role === 'FACULTY') navigate('/faculty', { replace: true });
      else if (user.role === 'STUDENT') navigate('/student', { replace: true });
      else if (user.role === 'EXAMINER') navigate('/examiner', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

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

  const [studentFullName, setStudentFullName] = useState('');
  const [studentRollNumber, setStudentRollNumber] = useState('');

  const [facultyFullName, setFacultyFullName] = useState('');
  const [facultyIdNumber, setFacultyIdNumber] = useState('');

const [adminLoginId, setAdminLoginId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [examinerLoginId, setExaminerLoginId] = useState('');
  const [examinerPassword, setExaminerPassword] = useState('');
  const [showExaminerPassword, setShowExaminerPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
        setError('Please provide both your Full Name and Faculty ID Number.');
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
    } else if (activeRole === 'EXAMINER') {
      if (!examinerLoginId.trim() || !examinerPassword) {
        setError('Please provide your Examiner Login ID and Password.');
        setLoading(false);
        return;
      }
      result = await loginExaminer(examinerLoginId, examinerPassword);
      if (result.success) {
        navigate('/examiner', { replace: true });
        return;
      }
    }

    setLoading(false);
    if (result && !result.success) {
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
      setForgotMessage(res.data.message || 'Password updated successfully!');
      setAdminPassword(newPassword);
    } catch (err) {
      setForgotError(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setForgotLoading(false);
    }
  };

const roleConfig = {
    STUDENT: { icon: GraduationCap, brand: '#6D001A', label: 'Student Portal', subtitle: 'Full Name + Roll Number' },
    FACULTY: { icon: Award, brand: '#850020', label: 'Faculty Portal', subtitle: 'Full Name + Faculty ID' },
    ADMIN: { icon: Shield, brand: '#171717', label: 'Admin Portal', subtitle: 'Login ID + Password' },
    EXAMINER: { icon: Shield, brand: '#6D001A', label: 'Examiner Portal', subtitle: 'Login ID + Password' },
  };

  return (
    <div className="min-h-screen bg-[#F7F5F5] text-[#171717] flex flex-col justify-center py-10 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-200 font-sans selection:bg-[#F8E9ED] selection:text-[#6D001A]">
      {/* 3D Background Scene */}
      <Login3DScene className="pointer-events-none" />

      {/* Subtle decorative glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(109,0,26,0.03)_0%,transparent_40%)] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center px-4 sm:px-0">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex justify-center mb-6 relative"
        >
          <TiltCard3D className="w-16 h-16 rounded-2xl bg-[#6D001A] text-white flex items-center justify-center shadow-lg border border-[#850020]/30">
            <Shield className="w-8 h-8 text-[#F8E9ED] stroke-[2.2]" />
          </TiltCard3D>
          <button
            type="button"
            onClick={() => {
              setServerIP(config.ip || '');
              setServerPort(config.port || 8081);
              clearError();
              setShowServerConfig(true);
            }}
            className="absolute right-0 top-1/2 -translate-y-1/2 p-2 rounded-lg text-[#666666] hover:text-[#171717] hover:bg-[#F0EDEE] transition-colors"
            aria-label="Server Configuration"
          >
            <Settings className="w-5 h-5" />
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#F8E9ED] border border-[#6D001A]/20 text-[#6D001A] text-xs font-semibold mb-4"
        >
          <Shield className="w-3 h-3 stroke-[2]" />
          <span>ScholarGuard</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-3xl sm:text-4xl font-black text-[#171717] tracking-tight"
        >
          Sign In
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-2 text-sm text-[#666666]"
        >
          Institutional Early Dropout Prediction System
        </motion.p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="bg-[#FFFFFF] border border-[#E5E5E5] shadow-sm rounded-2xl p-6 sm:p-8"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F8E9ED] border border-[#6D001A]/20 mb-6"
          >
            <button
              type="button"
              onClick={() => handleRoleChange('STUDENT')}
              className={`flex items-center justify-center space-x-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeRole === 'STUDENT'
                  ? 'bg-[#6D001A] text-white shadow-xs'
                  : 'text-[#666666] hover:text-[#171717]'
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
                  ? 'bg-[#850020] text-white shadow-xs'
                  : 'text-[#666666] hover:text-[#171717]'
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
                  ? 'bg-[#171717] text-white shadow-xs'
                  : 'text-[#666666] hover:text-[#171717]'
              }`}
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Admin</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange('EXAMINER')}
              className={`flex items-center justify-center space-x-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeRole === 'EXAMINER'
                  ? 'bg-[#6D001A] text-white shadow-xs'
                  : 'text-[#666666] hover:text-[#171717]'
              }`}
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Examiner</span>
            </button>
          </motion.div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#F8E9ED] border border-[#6D001A]/30 text-[#6D001A] flex items-start space-x-2.5 text-xs font-medium">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <div className="flex-1">{error}</div>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            {activeRole === 'STUDENT' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#666666] uppercase tracking-wider mb-1.5">
                    Student Full Name
                  </label>
                  <div className="relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#666666]">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={studentFullName}
                      onChange={(e) => setStudentFullName(e.target.value)}
                      placeholder="e.g. Rahul Verma"
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl text-xs text-[#171717] placeholder-[#666666] focus:border-[#6D001A] focus:ring-1 focus:ring-[#6D001A] transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#666666] uppercase tracking-wider mb-1.5">
                    Roll Number
                  </label>
                  <div className="relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#666666]">
                      <Hash className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={studentRollNumber}
                      onChange={(e) => setStudentRollNumber(e.target.value)}
                      placeholder="e.g. CS-A-01 or CS401"
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl text-xs font-mono text-[#171717] placeholder-[#666666] focus:border-[#6D001A] focus:ring-1 focus:ring-[#6D001A] transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs font-semibold text-white bg-[#6D001A] hover:bg-[#850020] border border-[#6D001A] shadow-xs hover:shadow-md transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>Verifying Student Identity...</span>
                      </>
                    ) : (
                      <>
                        <span>Enter Student Portal</span>
                        <ArrowRight className="w-4 h-4 text-[#F8E9ED]" />
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

            {activeRole === 'FACULTY' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#666666] uppercase tracking-wider mb-1.5">
                    Faculty Full Name
                  </label>
                  <div className="relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#666666]">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={facultyFullName}
                      onChange={(e) => setFacultyFullName(e.target.value)}
                      placeholder="e.g. Dr. Rajesh Iyer"
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl text-xs text-[#171717] placeholder-[#666666] focus:border-[#6D001A] focus:ring-1 focus:ring-[#6D001A] transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#666666] uppercase tracking-wider mb-1.5">
                    Faculty ID Number
                  </label>
                  <div className="relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#666666]">
                      <BadgeCheck className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={facultyIdNumber}
                      onChange={(e) => setFacultyIdNumber(e.target.value)}
                      placeholder="e.g. F001"
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl text-xs font-mono text-[#171717] placeholder-[#666666] focus:border-[#6D001A] focus:ring-1 focus:ring-[#6D001A] transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs font-semibold text-white bg-[#850020] hover:bg-[#6D001A] border border-[#850020] shadow-xs hover:shadow-md transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>Verifying Faculty Credentials...</span>
                      </>
                    ) : (
                      <>
                        <span>Enter Faculty Portal</span>
                        <ArrowRight className="w-4 h-4 text-[#F8E9ED]" />
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

            {activeRole === 'ADMIN' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#666666] uppercase tracking-wider mb-1.5">
                    Admin Login ID
                  </label>
                  <div className="relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#666666]">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={adminLoginId}
                      onChange={(e) => setAdminLoginId(e.target.value)}
                      placeholder="e.g. admin"
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl text-xs text-[#171717] placeholder-[#666666] focus:border-[#6D001A] focus:ring-1 focus:ring-[#6D001A] transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-[#666666] uppercase tracking-wider">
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
                      className="text-xs font-medium text-[#6D001A] hover:text-[#850020] transition-colors"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#666666]">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showAdminPassword ? 'text' : 'password'}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      className="block w-full pl-10 pr-10 py-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl text-xs text-[#171717] placeholder-[#666666] focus:border-[#6D001A] focus:ring-1 focus:ring-[#6D001A] transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPassword(!showAdminPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#666666] hover:text-[#171717]"
                    >
                      {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs font-semibold text-white bg-[#171717] hover:bg-[#6D001A] border border-[#171717] shadow-xs hover:shadow-md transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>Authenticating Administrator...</span>
                      </>
                    ) : (
                      <>
                        <span>Enter Governance Console</span>
                        <ArrowRight className="w-4 h-4 text-[#F8E9ED]" />
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

            {activeRole === 'EXAMINER' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#666666] uppercase tracking-wider mb-1.5">
                    Examiner Login ID
                  </label>
                  <div className="relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#666666]">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={examinerLoginId}
                      onChange={(e) => setExaminerLoginId(e.target.value)}
                      placeholder="e.g. EXM101"
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl text-xs text-[#171717] placeholder-[#666666] focus:border-[#6D001A] focus:ring-1 focus:ring-[#6D001A] transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-[#666666] uppercase tracking-wider">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowExaminerPassword(!showExaminerPassword);
                        setError(null);
                      }}
                      className="text-xs font-medium text-[#6D001A] hover:text-[#850020] transition-colors"
                    >
                      {showExaminerPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <div className="relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#666666]">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showExaminerPassword ? 'text' : 'password'}
                      value={examinerPassword}
                      onChange={(e) => setExaminerPassword(e.target.value)}
                      placeholder="••••••••"
                      className="block w-full pl-10 pr-10 py-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl text-xs text-[#171717] placeholder-[#666666] focus:border-[#6D001A] focus:ring-1 focus:ring-[#6D001A] transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl text-xs font-semibold text-white bg-[#6D001A] hover:bg-[#850020] border border-[#6D001A] shadow-xs hover:shadow-md transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                        <span>Verifying Examiner Credentials...</span>
                      </>
                    ) : (
                      <>
                        <span>Enter Examiner Portal</span>
                        <ArrowRight className="w-4 h-4 text-[#F8E9ED]" />
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </form>
        </motion.div>
      </div>

      {showServerConfig && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto bg-[#000000]/40 backdrop-blur-sm">
          <div className="max-w-sm w-full p-6 shadow-xl relative bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl my-4 animate-fade-in-up">
            <button
              onClick={() => setShowServerConfig(false)}
              className="absolute top-3 right-3 text-[#666666] hover:text-[#171717]"
              aria-label="Close server configuration"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#F8E9ED] border border-[#6D001A]/20 text-[#6D001A] flex items-center justify-center">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#171717]">Server Configuration</h3>
                <p className="text-xs text-[#666666]">Backend connection settings</p>
              </div>
            </div>

            {connectionError && (
              <div className="mb-4 p-3 rounded-lg bg-[#F8E9ED] border border-[#6D001A]/30 text-[#6D001A] text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <div className="flex-1">{connectionError}</div>
              </div>
            )}

            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-xs font-semibold text-[#666666] mb-1">
                  Server IP Address
                </label>
                <div className="relative rounded-lg">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#666666]">
                    <Wifi className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={serverIP}
                    onChange={(e) => setServerIP(e.target.value)}
                    placeholder="e.g. 10.22.7.241"
                    className="block w-full pl-10 pr-3.5 py-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl text-xs text-[#171717] placeholder-[#666666] font-mono focus:border-[#6D001A] focus:ring-1 focus:ring-[#6D001A] transition-all"
                    required
                    autoComplete="off"
                    disabled={isConnecting || configLoading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#666666] mb-1">
                  API Port
                </label>
                <div className="relative rounded-lg">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#666666]">
                    <Hash className="w-4 h-4" />
                  </div>
                  <input
                    type="number"
                    value={serverPort}
                    onChange={(e) => setServerPort(parseInt(e.target.value) || 8081)}
                    placeholder="8081"
                    min="1"
                    max="65535"
                    className="block w-full pl-10 pr-3.5 py-2.5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl text-xs text-[#171717] placeholder-[#666666] font-mono focus:border-[#6D001A] focus:ring-1 focus:ring-[#6D001A] transition-all"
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
                    <CheckCircle className="w-3.5 h-3.5 text-[#3F7D5A]" />
                    <span className="text-[#3F7D5A] font-medium">Connected</span>
                  </>
                )}
                {connectionStatus === 'connecting' && (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#850020]" />
                    <span className="text-[#850020] font-medium">Connecting...</span>
                  </>
                )}
                {connectionStatus === 'checking' && (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#666666]" />
                    <span className="text-[#666666] font-medium">Checking...</span>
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
                    <WifiOff className="w-3.5 h-3.5 text-[#666666]" />
                    <span className="text-[#666666] font-medium">Not configured</span>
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
                <span className="text-xs text-[#666666] font-mono bg-[#F0EDEE] px-2 py-1 rounded">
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
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#171717] hover:bg-[#6D001A] border border-[#171717] shadow-xs hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center space-x-2"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <span>Connect to Server</span>
                  <ArrowRight className="w-4 h-4 text-[#F8E9ED]" />
                </>
              )}
            </button>

            <p className="text-center text-xs text-[#666666] mt-3">
              Private IPv4 only (10.x, 172.16-31.x, 192.168.x, 127.0.0.1)
            </p>
          </div>
        </div>
      )}

      {showForgotModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto bg-[#000000]/40 backdrop-blur-sm">
          <div className="max-w-md w-full p-6 shadow-xl relative bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl my-4">
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 text-[#666666] hover:text-[#171717]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#F8E9ED] border border-[#6D001A]/20 text-[#6D001A] flex items-center justify-center">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#171717]">Reset Account Password</h3>
                <p className="text-xs text-[#666666]">Institutional recovery token</p>
              </div>
            </div>

            {forgotError && (
              <div className="mb-4 p-3 rounded-lg bg-[#F8E9ED] border border-[#6D001A]/30 text-[#6D001A] text-xs">
                {forgotError}
              </div>
            )}
            {forgotMessage && (
              <div className="mb-4 p-3 rounded-lg bg-[#F0EDEE] border border-[#C5A7AC] text-[#3F7D5A] text-xs">
                {forgotMessage}
              </div>
            )}

            {!resetToken ? (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#666666] mb-1">
                    Registered Email Address
                  </label>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="e.g. admin@edps.institution.edu"
                    className="w-full text-xs p-2.5 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] text-[#171717]"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#6D001A] hover:bg-[#850020] shadow-xs disabled:opacity-50"
                >
                  {forgotLoading ? 'Requesting Token...' : 'Generate Reset Token'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#666666] mb-1">
                    Reset Token
                  </label>
                  <input
                    type="text"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-[#E5E5E5] font-mono bg-[#F0EDEE] text-[#171717]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#666666] mb-1">
                    New Password (Min 6 chars)
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs p-2.5 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] text-[#171717]"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#6D001A] hover:bg-[#850020] shadow-xs disabled:opacity-50"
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


