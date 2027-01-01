import React, { Component } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ServerConfigProvider } from './context/ServerConfigContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AppStartup from './pages/AppStartup';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import FacultyDashboard from './pages/FacultyDashboard';
import StudentDashboard from './pages/StudentDashboard';
import PerformanceMonitoring from './pages/PerformanceMonitoring';
import ExaminerLogin from './pages/ExaminerLogin';
import ExaminerDashboard from './pages/ExaminerDashboard';
import AdmissionForm from './pages/AdmissionForm';
import ExcelAdmissionUpload from './pages/ExcelAdmissionUpload';
import DataUpdating from './pages/DataUpdating';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Unhandled UI Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F5F5] dark:bg-[#F7F5F5] flex items-center justify-center p-6 text-[#171717] text-[#171717]">
          <div className="max-w-md w-full bg-[#FFFFFF] dark:bg-[#FFFFFF] border border-[#E5E5E5] border-[#E5E5E5] rounded-2xl shadow-sm p-6 text-center space-y-4">
            <div className="w-12 h-12 bg-[#B84A4A]/10 text-[#B84A4A] text-[#B84A4A] rounded-xl flex items-center justify-center mx-auto text-xl font-bold">
              !
            </div>
            <h2 className="text-lg font-bold text-[#171717] dark:text-white">Application Error</h2>
            <p className="text-xs text-[#666666] text-[#666666] leading-relaxed">
              {this.state.error?.message || 'An unexpected rendering error occurred.'}
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                onClick={() => {
                  this.setState({ hasError: false });
                  window.location.reload();
                }}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#6D001A] text-white hover:bg-[#850020] transition-colors cursor-pointer"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-[#E5E5E5] border-[#E5E5E5] text-[#666666] text-[#666666] hover:bg-[#F0EDEE] dark:hover:bg-[#F0EDEE] transition-colors"
              >
                Go to Home
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <ServerConfigProvider>
          <AuthProvider>
            <Routes>
            {/* Public Routes - Startup Flow & Multi-Role Authentication */}
            <Route path="/" element={<AppStartup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/login/student" element={<Login defaultRole="STUDENT" />} />
            <Route path="/login/faculty" element={<Login defaultRole="FACULTY" />} />
            <Route path="/login/admin" element={<Login defaultRole="ADMIN" />} />
            <Route path="/login/examiner" element={<ExaminerLogin />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Role-Protected Routes */}
            <Route
              path="/examiner/*"
              element={
                <ProtectedRoute allowedRoles={['EXAMINER', 'ADMIN']}>
                  <ExaminerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/admission-form"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'FACULTY']}>
                  <AdmissionForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/faculty/admission-form"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'FACULTY']}>
                  <AdmissionForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/excel-upload"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'FACULTY']}>
                  <ExcelAdmissionUpload />
                </ProtectedRoute>
              }
            />
            <Route
              path="/faculty/excel-upload"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'FACULTY']}>
                  <ExcelAdmissionUpload />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/data-update"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'FACULTY']}>
                  <DataUpdating />
                </ProtectedRoute>
              }
            />
            <Route
              path="/faculty/data-update"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'FACULTY']}>
                  <DataUpdating />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/performance"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <PerformanceMonitoring />
                </ProtectedRoute>
              }
            />
            <Route
              path="/faculty/performance"
              element={
                <ProtectedRoute allowedRoles={['FACULTY', 'ADMIN']}>
                  <PerformanceMonitoring />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/faculty/*"
              element={
                <ProtectedRoute allowedRoles={['FACULTY', 'ADMIN']}>
                  <FacultyDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/*"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'FACULTY', 'ADMIN']}>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />

            {/* Custom 404 fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </ServerConfigProvider>
      </Router>
    </ErrorBoundary>
  );
}


