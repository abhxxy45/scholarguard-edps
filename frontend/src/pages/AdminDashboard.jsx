import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/axiosClient';
import studentApi from '../api/studentApi';
import { dashboardApi } from '../api/dashboardApi';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/Navbar';
import StudentDirectory from '../components/student/StudentDirectory';
import StudentForm from '../components/student/StudentForm';
import NotificationBell from '../components/notification/NotificationBell';
import RiskDistributionChart from '../components/charts/RiskDistributionChart';
import DepartmentBarChart from '../components/charts/DepartmentBarChart';
import InterventionCreateModal from '../components/intervention/InterventionCreateModal';
import ReportCenter from '../components/report/ReportCenter';
import UserManagementTable from '../components/admin/UserManagementTable';
import FacultyDirectory from '../components/admin/FacultyDirectory';
import FacultyManagementModal from '../components/admin/FacultyManagementModal';
import AcademicStructureManager from '../components/admin/AcademicStructureManager';
import AuditLogViewer from '../components/admin/AuditLogViewer';
import SystemSettingsPanel from '../components/admin/SystemSettingsPanel';
import AdminAttendanceViewer from '../components/admin/AdminAttendanceViewer';
import FacultySubjectAssignmentManager from '../components/admin/FacultySubjectAssignmentManager';
import FacultyAcademicPerformanceChart from '../components/faculty/FacultyAcademicPerformanceChart';
import {
  Shield,
  LogOut,
  CheckCircle,
  Server,
  User,
  Users,
  UserPlus,
  ShieldAlert,
  ArrowLeft,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Award,
  Sparkles,
  BrainCircuit,
  Activity,
  Calendar,
  RotateCcw,
  PlusCircle,
  ExternalLink,
  ChevronRight,
  FileText,
  Building2,
  History,
  Settings,
  HeartHandshake,
  CheckSquare,
  ArrowRight,
  BookOpen
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'analytics' | 'reports' | 'students' | 'directory' | 'register' | 'add-student' | 'faculty' | 'add-faculty' | 'structure' | 'add-department' | 'users' | 'audit' | 'settings' | 'edit-student'
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });
  const [editingStudentData, setEditingStudentData] = useState(null);
  const [backendTest, setBackendTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddFacultyModal, setShowAddFacultyModal] = useState(false);

  // Auto-adapt sidebar state when crossing lg (1024px) breakpoint
  useEffect(() => {
    let prevWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const handleResize = () => {
      const currentWidth = window.innerWidth;
      if (prevWidth < 1024 && currentWidth >= 1024) {
        setSidebarOpen(true);
      } else if (prevWidth >= 1024 && currentWidth < 1024) {
        setSidebarOpen(false);
      }
      prevWidth = currentWidth;
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Analytics State
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState(null);

  // Intervention modal state from High Risk list
  const [interventionModalOpen, setInterventionModalOpen] = useState(false);
  const [targetStudentForIntervention, setTargetStudentForIntervention] = useState(null);

  useEffect(() => {
    loadAnalytics();

    apiClient.get('/admin/dashboard-summary')
      .then((res) => setBackendTest(res.data))
      .catch((err) => setBackendTest({ error: err.response?.data?.message || err.message }))
      .finally(() => setLoading(false));
  }, []);

  const loadAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      setAnalyticsError(null);
      const data = await dashboardApi.getAdminDashboard();
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load admin dashboard analytics:', err);
      setAnalyticsError(err.response?.data?.message || err.message || 'Failed to load executive analytics.');
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const handleFullEdit = async (studentId) => {
    try {
      const res = await studentApi.getStudentById(studentId);
      setEditingStudentData(res.data);
      setActiveTab('edit-student');
    } catch (e) {
      console.error('Failed to load student for edit', e);
    }
  };

  const handleOpenIntervention = (highRiskStudent) => {
    setTargetStudentForIntervention({
      id: highRiskStudent.studentId,
      fullName: highRiskStudent.fullName,
      firstName: highRiskStudent.fullName,
      lastName: '',
      prnNumber: highRiskStudent.enrollmentNumber,
      rollNumber: highRiskStudent.enrollmentNumber
    });
    setInterventionModalOpen(true);
  };

  const formatRiskProbability = (prob) => {
    if (prob == null || isNaN(prob)) return 'N/A';
    let p = Number(prob);
    if (p > 1.0) return `${p.toFixed(1)}%`;
    return `${(p * 100).toFixed(1)}%`;
  };

  const getBreadcrumbTitle = () => {
    switch (activeTab) {
      case 'dashboard':
      case 'analytics':
        return 'Executive Analytics';
      case 'attendance':
        return 'Institutional Attendance Governance';
      case 'students':
      case 'directory':
        return 'Student Directory';
      case 'faculty':
      case 'users':
        return 'Faculty Directory';
      case 'add-student':
      case 'register':
        return 'Add Student';
      case 'add-faculty':
        return 'Add Faculty';
      case 'add-department':
      case 'structure':
        return 'Academic Structure & Departments';
      case 'faculty-assignments':
        return 'Faculty Subject Assignments';
      case 'reports':
        return 'Reports & Export';
      case 'audit':
        return 'System Activity Log';
      case 'settings':
        return 'System Settings';
      case 'edit-student':
        return 'Edit Student Profile';
      default:
        return 'Admin Dashboard';
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#131615] text-[#252525] dark:text-[#EBE8E1] font-sans flex flex-col relative selection:bg-[#EBF2EE] selection:text-[#174A3A] transition-colors duration-200">
      {/* Left Sidebar */}
      <Sidebar
        role="ADMIN"
        activeTab={activeTab === 'analytics' ? 'dashboard' : activeTab}
        onTabChange={(tab) => {
          if (tab !== 'edit-student') setEditingStudentData(null);
          setActiveTab(tab);
        }}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Layout with Top Header */}
      <div className={`flex flex-col min-h-screen relative z-10 transition-all duration-300 ease-in-out ${sidebarOpen ? 'lg:pl-72' : 'lg:pl-0'}`}>
        <Navbar
          backendConnected={!loading}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          breadcrumb={getBreadcrumbTitle()}
          category="Administration"
        />

        <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto space-y-6">
          {/* Tab 0: Executive Analytics & KPIs */}
          {(activeTab === 'analytics' || activeTab === 'dashboard') && (
            <div className="space-y-6">
              {/* Executive Command Banner */}
              <div className="relative overflow-hidden rounded-xl bg-[#174A3A] border border-[#1E5846] p-6 sm:p-7 text-white shadow-xs">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-md bg-[#10352A] text-[#DFECE5] border border-[#235847] text-xs font-medium mb-2">
                      <Shield className="w-3.5 h-3.5 text-[#D97757] stroke-[2]" />
                      <span>Early Dropout Prediction System (EDPS)</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                      Welcome, Administrator {user?.fullName || ''}
                    </h1>
                    <p className="text-sm text-[#D1DFD8] mt-1 max-w-2xl leading-relaxed">
                      Institutional Governance • Monitor student census telemetry, automated dropout risk distributions, and faculty mentoring intervention compliance.
                    </p>
                  </div>

                  {/* Right Analytics Badge */}
                  <div className="hidden lg:flex items-center space-x-3 bg-[#10352A] border border-[#235847] px-4 py-3 rounded-lg self-start md:self-center">
                    <div className="w-9 h-9 rounded-md bg-[#174A3A] flex items-center justify-center">
                      <BrainCircuit className="w-5 h-5 text-[#D97757] stroke-[2]" />
                    </div>
                    <div className="text-left">
                      <div className="text-xs font-bold text-white uppercase tracking-wider">Predictive Inference</div>
                      <div className="text-xs text-[#DFECE5] font-mono">KNN Engine Active</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* KPI Header with Live Refresh */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#252525] dark:text-white">Institutional Key Performance Indicators</h2>
                  <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                    Live telemetry across institutional census, ML prediction store, and mentoring plans.
                  </p>
                </div>
                <button
                  onClick={loadAnalytics}
                  disabled={analyticsLoading}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg border border-[#D2CCC0] dark:border-[#38423E] bg-[#FAF9F5] dark:bg-[#232926] text-xs font-semibold text-[#252525] dark:text-[#E8EAE9] hover:bg-[#EFECE2] dark:hover:bg-[#2C3330] hover:text-[#174A3A] dark:hover:text-[#74D5A4] hover:border-[#174A3A]/50 dark:hover:border-[#74D5A4]/50 hover:-translate-y-0.5 active:translate-y-0.5 active:scale-95 transition-all shadow-2xs hover:shadow-xs disabled:opacity-50 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-[#174A3A]/30"
                  aria-label="Refresh Data"
                >
                  <RotateCcw className={`w-3.5 h-3.5 stroke-[2] transition-transform duration-500 ${analyticsLoading ? 'animate-spin text-[#174A3A] dark:text-[#74D5A4]' : 'group-hover:rotate-180 text-[#5C5A55] dark:text-[#9DA39F] group-hover:text-[#174A3A] dark:group-hover:text-[#74D5A4]'}`} />
                  <span>Refresh Data</span>
                </button>
              </div>

              {analyticsError && (
                <div className="p-4 rounded-xl bg-[#FAF0F0] border border-[#EABBBB] text-[#B84A4A] text-xs font-medium">
                  {analyticsError}
                </div>
              )}

              {/* 6 Clean White KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-4">
                {/* 1: Total Students */}
                <div className="edps-metric-card p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] group-hover:text-[#174A3A] dark:group-hover:text-[#74D5A4] transition-colors truncate flex-1 min-w-0">
                      Total Students
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#174A3A] group-hover:text-white transition-all duration-200 shadow-2xs">
                      <Users className="w-4 h-4 stroke-[2]" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-[#252525] dark:text-white truncate">
                    {analytics?.totalStudents ?? (analyticsLoading ? '...' : 0)}
                  </div>
                  <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-1 truncate">
                    <span className="font-medium">Institutional Census</span>
                  </div>
                </div>

                {/* 2: High Risk */}
                <div className="edps-metric-card card-risk-high p-4 sm:p-5 border-[#E5E1D8] dark:border-[#381E1E] flex flex-col justify-between min-w-0 group cursor-default">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#B84A4A] dark:text-[#FFA3A3] truncate flex-1 min-w-0">
                      High Risk
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#B84A4A] group-hover:text-white transition-all duration-200 shadow-2xs">
                      <AlertTriangle className="w-4 h-4 stroke-[2]" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-[#B84A4A] dark:text-[#FFA3A3] truncate">
                    {analytics?.highRiskStudents ?? analytics?.highRiskPredictionsCount ?? analytics?.riskDistribution?.highRiskCount ?? (analyticsLoading ? '...' : 0)}
                  </div>
                  <div className="text-[11px] text-[#B84A4A] dark:text-[#FFA3A3] mt-1 truncate">
                    <span className="font-semibold">Immediate Attention</span>
                  </div>
                </div>

                {/* 3: Moderate Risk */}
                <div className="edps-metric-card card-risk-medium p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#C58A2A] dark:text-[#F2BE63] truncate flex-1 min-w-0">
                      Moderate Risk
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#FAF4E8] dark:bg-[#332A18] text-[#C58A2A] dark:text-[#F2BE63] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#C58A2A] group-hover:text-white transition-all duration-200 shadow-2xs">
                      <Activity className="w-4 h-4 stroke-[2]" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-[#C58A2A] dark:text-[#F2BE63] truncate">
                    {analytics?.moderateRiskStudents ?? analytics?.riskDistribution?.mediumRiskCount ?? (analyticsLoading ? '...' : 0)}
                  </div>
                  <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-1 truncate">
                    <span className="font-medium">Preventive Monitoring</span>
                  </div>
                </div>

                {/* 4: Active Interventions */}
                <div className="edps-metric-card card-risk-terracotta p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] group-hover:text-[#D97757] dark:group-hover:text-[#FFA382] transition-colors truncate flex-1 min-w-0">
                      Interventions
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#FDF6F3] dark:bg-[#3D231B] text-[#D97757] dark:text-[#FFA382] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#D97757] group-hover:text-white transition-all duration-200 shadow-2xs">
                      <HeartHandshake className="w-4 h-4 stroke-[2]" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-[#252525] dark:text-white truncate">
                    {analytics?.activeInterventions ?? analytics?.inProgressInterventions ?? analytics?.totalInterventions ?? (analyticsLoading ? '...' : 0)}
                  </div>
                  <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-1 truncate">
                    <span className="font-medium">Mentoring Plans</span>
                  </div>
                </div>

                {/* 5: Recommendations */}
                <div className="edps-metric-card p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] group-hover:text-[#2F6B57] dark:group-hover:text-[#74D5A4] transition-colors truncate flex-1 min-w-0">
                      Recommendations
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#FAF9F5] dark:bg-[#232926] text-[#2F6B57] dark:text-[#74D5A4] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#2F6B57] group-hover:text-white transition-all duration-200 shadow-2xs">
                      <Award className="w-4 h-4 stroke-[2]" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-[#252525] dark:text-white truncate">
                    {analytics?.totalRecommendations ?? (analyticsLoading ? '...' : 0)}
                  </div>
                  <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-1 truncate">
                    <span className="font-medium">Action Strategies</span>
                  </div>
                </div>

                {/* 6: ML Predictions */}
                <div className="edps-metric-card p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] group-hover:text-[#174A3A] dark:group-hover:text-[#74D5A4] transition-colors truncate flex-1 min-w-0">
                      ML Predictions
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#174A3A] group-hover:text-white transition-all duration-200 shadow-2xs">
                      <BrainCircuit className="w-4 h-4 stroke-[2]" />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-[#252525] dark:text-white truncate">
                    {analytics?.predictionsRun ?? analytics?.totalPredictionsCount ?? (analyticsLoading ? '...' : 0)}
                  </div>
                  <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-1 truncate">
                    <span className="font-medium">KNN Inference Active</span>
                  </div>
                </div>
              </div>

              {/* Charts Grid: Risk Distribution, Department Breakdown & Performance */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="aurora-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-[#252525] dark:text-white">Institutional Dropout Risk Distribution</h3>
                      <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">Total cohort classification evaluated by ML engine</p>
                    </div>
                  </div>
                  <RiskDistributionChart riskDistribution={analytics?.riskDistribution} />
                </div>

                <div className="aurora-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-[#252525] dark:text-white">Department Enrollment & Risk Breakdown</h3>
                      <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">Comparative student census and critical dropout cases</p>
                    </div>
                  </div>
                  <DepartmentBarChart departmentStats={analytics?.departmentStats} />
                </div>
              </div>

              {/* Overall Academic Performance Graph for Admin */}
              <div className="aurora-card p-6">
                <FacultyAcademicPerformanceChart
                  analytics={analytics}
                  cohortStudents={analytics?.urgentHighRiskStudents || []}
                  loading={analyticsLoading}
                />
              </div>

              {/* High-Risk Urgent Action Alert Table / Mobile Cards */}
              <div className={`aurora-card overflow-hidden ${
                (analytics?.urgentHighRiskStudents?.length || 0) > 0 ? 'border-rose-200 dark:border-rose-900/60' : ''
              }`}>
                <div className="px-4 sm:px-6 py-4 border-b border-[#E5E1D8] dark:border-[#2C3330] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#FAF9F5] dark:bg-[#232926]">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-[#B84A4A] dark:text-[#FFA3A3] border border-rose-200 dark:border-rose-900/60 flex items-center justify-center font-bold shrink-0">
                      <AlertTriangle className="w-4 h-4 stroke-[2]" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#252525] dark:text-white">
                        High Dropout Risk Students Requiring Immediate Intervention
                      </h3>
                      <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                        Students crossing critical probability thresholds requiring mentoring or attendance plans
                      </p>
                    </div>
                  </div>
                  <span className="self-start sm:self-auto text-xs font-bold px-3 py-1 bg-rose-50 dark:bg-rose-950/50 text-[#B84A4A] dark:text-[#FFA3A3] border border-rose-200 dark:border-rose-900/60 rounded-full">
                    {analytics?.urgentHighRiskStudents?.length || 0} Critical Cases
                  </span>
                </div>

                {(!analytics?.urgentHighRiskStudents || analytics.urgentHighRiskStudents.length === 0) ? (
                  <div className="p-10 text-center text-[#73716B] dark:text-[#9DA39F]">
                    <CheckCircle className="w-9 h-9 text-[#3F7D5A] dark:text-[#74D5A4] mx-auto mb-2 opacity-90 stroke-[2]" />
                    <p className="text-sm font-semibold text-[#252525] dark:text-white">No High-Risk Students Detected</p>
                    <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-0.5">All evaluated student cohorts are within stable academic risk thresholds.</p>
                  </div>
                ) : (
                  <>
                    {/* Mobile Student Card List (Visible below sm breakpoint) */}
                    <div className="block sm:hidden divide-y divide-[#E5E1D8] dark:divide-[#2C3330] p-4 space-y-3">
                      {analytics.urgentHighRiskStudents.map((s) => (
                        <div key={s.studentId} className="pt-3 first:pt-0 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-bold text-xs text-[#252525] dark:text-white">{s.fullName}</div>
                              <div className="text-[10px] text-[#73716B] dark:text-[#9DA39F] font-mono">{s.enrollmentNumber}</div>
                              <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">{s.departmentName || 'General'} • Sem {s.semester || 'N/A'}</div>
                            </div>
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold badge-high-risk shrink-0">
                              {formatRiskProbability(s.dropoutRiskProbability)} Risk
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {s.primaryRiskFactors && s.primaryRiskFactors.length > 0 ? (
                              s.primaryRiskFactors.map((rf, idx) => (
                                <span key={idx} className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] border border-[#E5E1D8] dark:border-[#2C3330]">
                                  {rf}
                                </span>
                              ))
                            ) : (
                              <span className="text-[10px] text-[#73716B] dark:text-[#9DA39F] italic">Multi-factor deficiency</span>
                            )}
                          </div>
                          <button
                            onClick={() => handleOpenIntervention(s)}
                            className="w-full flex items-center justify-center space-x-1.5 py-2.5 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold shadow-xs cursor-pointer min-h-[44px]"
                          >
                            <PlusCircle className="w-3.5 h-3.5" />
                            <span>Initiate Intervention</span>
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Desktop Full Table (Visible sm and above) */}
                    <div className="hidden sm:block overflow-x-auto">
                      <table className="w-full text-left text-xs text-[#252525] dark:text-[#EBE8E1]">
                        <thead className="bg-[#FAF9F5] dark:bg-[#1E2321] text-[11px] uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] border-b border-[#E5E1D8] dark:border-[#2C3330]">
                          <tr>
                            <th className="px-6 py-3 font-semibold">Student Name & PRN</th>
                            <th className="px-4 py-3 font-semibold">Department / Sem</th>
                            <th className="px-4 py-3 font-semibold">Risk Probability</th>
                            <th className="px-4 py-3 font-semibold">Primary Risk Factors</th>
                            <th className="px-6 py-3 font-semibold text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330] bg-white dark:bg-[#1C201E]">
                          {analytics.urgentHighRiskStudents.map((s) => (
                            <tr key={s.studentId} className="hover:bg-[#FAF9F5] dark:hover:bg-[#232926] transition-colors group">
                              <td className="px-6 py-3.5">
                                <div className="font-bold text-[#252525] dark:text-white group-hover:text-[#174A3A] dark:group-hover:text-[#74D5A4] transition-colors">{s.fullName}</div>
                                <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F] font-mono">{s.enrollmentNumber}</div>
                              </td>
                              <td className="px-4 py-3.5">
                                <span className="font-semibold text-[#252525] dark:text-white">{s.departmentName || 'General'}</span>
                                <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Semester {s.semester || 'N/A'}</div>
                              </td>
                              <td className="px-4 py-3.5">
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold badge-high-risk shadow-2xs">
                                  {formatRiskProbability(s.dropoutRiskProbability)} High Risk
                                </span>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex flex-wrap gap-1">
                                  {s.primaryRiskFactors && s.primaryRiskFactors.length > 0 ? (
                                    s.primaryRiskFactors.map((rf, idx) => (
                                      <span
                                        key={idx}
                                        className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] border border-[#E5E1D8] dark:border-[#2C3330] group-hover:border-[#C5BFB2] transition-colors"
                                      >
                                        {rf}
                                      </span>
                                    ))
                                  ) : (
                                    <span className="text-[11px] text-[#73716B] dark:text-[#9DA39F] italic">Multi-factor academic deficiency</span>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-3.5 text-right">
                                <button
                                  onClick={() => handleOpenIntervention(s)}
                                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold hover:-translate-y-0.5 active:translate-y-0.5 active:scale-95 transition-all shadow-xs hover:shadow-sm cursor-pointer min-h-[36px]"
                                >
                                  <PlusCircle className="w-3.5 h-3.5 stroke-[2]" />
                                  <span>Intervene</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>

              {/* Support Modules: Recommendations & Active Interventions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* AI Recommendations Panel */}
                <div className="aurora-card p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
                    <div className="flex items-center space-x-2.5">
                      <div className="p-2 rounded-xl bg-[#174A3A] dark:bg-[#204E3E] text-white shadow-2xs">
                        <Sparkles className="w-4 h-4 text-[#DFECE5] stroke-[2]" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#252525] dark:text-white">Institutional AI Recommendations</h3>
                        <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Data-driven early intervention strategies</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] bg-[#EBF2EE] dark:bg-[#1A3329] border border-[#D5E3DB] dark:border-[#2C5242] px-2.5 py-0.5 rounded-full">
                      Automated Insights
                    </span>
                  </div>

                  <div className="space-y-3 pt-1">
                    <div className="p-3.5 rounded-xl bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] flex items-center justify-between shadow-2xs">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-[#FAF4E8] dark:bg-[#332A18] text-[#C58A2A] dark:text-[#F2BE63] flex items-center justify-center font-bold text-xs">
                          <Calendar className="w-4 h-4 stroke-[2]" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#252525] dark:text-white">Attendance Monitoring Plan</div>
                          <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Cohort attendance falling below 75% threshold</div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#D97757] dark:text-[#FFA382]">Priority High</span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] flex items-center justify-between shadow-2xs">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-[#FDF6F3] dark:bg-[#3D231B] text-[#D97757] dark:text-[#FFA382] flex items-center justify-center font-bold text-xs">
                          <HeartHandshake className="w-4 h-4 stroke-[2]" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#252525] dark:text-white">Academic Mentoring Support</div>
                          <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Assign faculty mentors for remedial subject reviews</div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#174A3A] dark:text-[#74D5A4]">Active</span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] flex items-center justify-between shadow-2xs">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-[#EBF2EE] dark:bg-[#1A3326] text-[#3F7D5A] dark:text-[#74D5A4] flex items-center justify-center font-bold text-xs">
                          <CheckSquare className="w-4 h-4 stroke-[2]" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#252525] dark:text-white">Socioeconomic Advisory</div>
                          <div className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Fee concession and scholarship guidance checks</div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#3F7D5A] dark:text-[#74D5A4]">Recommended</span>
                    </div>
                  </div>
                </div>

                {/* Recent Activity Timeline */}
                <div className="aurora-card p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
                    <div className="flex items-center space-x-2.5">
                      <div className="p-2 rounded-xl bg-[#FAF9F5] dark:bg-[#232926] text-[#174A3A] dark:text-[#74D5A4] border border-[#E5E1D8] dark:border-[#2C3330]">
                        <History className="w-4 h-4 stroke-[2]" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#252525] dark:text-white">Recent System Activity</h3>
                        <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">Traceable audit ledger entries</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab('audit')}
                      className="text-xs font-semibold text-[#174A3A] dark:text-[#74D5A4] hover:text-[#2F6B57] dark:hover:text-[#A3E5C2] cursor-pointer"
                    >
                      View All Logs
                    </button>
                  </div>

                  {(!analytics?.recentActivities || analytics.recentActivities.length === 0) ? (
                    <div className="p-8 text-center text-[#73716B] dark:text-[#9DA39F] text-xs flex flex-col items-center justify-center space-y-1">
                      <History className="w-7 h-7 text-[#73716B] dark:text-[#9DA39F] mb-1 opacity-60 stroke-[1.8]" />
                      <span className="font-semibold text-[#252525] dark:text-white">No Recent Activity</span>
                      <span>System activity events will stream here automatically.</span>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {analytics.recentActivities.slice(0, 4).map((act) => (
                        <div
                          key={act.id}
                          className="flex items-start justify-between p-3 rounded-xl bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] text-xs"
                        >
                          <div className="flex items-start space-x-2.5">
                            <div className="w-2 h-2 rounded-full bg-[#174A3A] dark:bg-[#74D5A4] mt-1.5 shrink-0" />
                            <div>
                              <div className="font-semibold text-[#252525] dark:text-white">{act.description}</div>
                              <span className="text-[10px] uppercase font-bold text-[#73716B] dark:text-[#9DA39F] bg-white dark:bg-[#1C201E] px-1.5 py-0.5 rounded border border-[#E5E1D8] dark:border-[#2C3330] mt-0.5 inline-block">
                                {act.type || 'EVENT'}
                              </span>
                            </div>
                          </div>
                          <div className="text-[11px] text-[#73716B] dark:text-[#8C938E] whitespace-nowrap ml-2">
                            {act.timestamp ? new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Tab: Student Directory */}
          {(activeTab === 'students' || activeTab === 'directory') && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-extrabold text-[#252525] dark:text-white">Institutional Student Directory</h2>
                  <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                    Filter by Department, Course, Semester, or Division to inspect class-level performance.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('add-student')}
                  className="inline-flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold shadow-xs cursor-pointer w-full sm:w-auto shrink-0 min-h-[40px]"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Add Student</span>
                </button>
              </div>

              <StudentDirectory allowFullEdit={true} onEditFull={handleFullEdit} />
            </div>
          )}

          {/* Tab: Faculty Directory */}
          {(activeTab === 'faculty' || activeTab === 'users') && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-4 shadow-xs gap-3">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 rounded-xl bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4]">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#252525] dark:text-white uppercase tracking-wider">
                      Subject-Level Faculty Assignments
                    </h3>
                    <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">
                      Assign specific courses and subjects to faculty mentors (Program + Division + Semester + Subject).
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('faculty-assignments')}
                  className="px-4 py-2 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-bold shadow-xs cursor-pointer flex items-center space-x-1.5 self-start sm:self-center"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Manage Subject Assignments</span>
                </button>
              </div>
              <FacultyDirectory onOpenAddFaculty={() => setShowAddFacultyModal(true)} />
            </div>
          )}

          {/* Tab: Faculty Subject Teaching Assignments */}
          {activeTab === 'faculty-assignments' && (
            <div className="space-y-4">
              <FacultySubjectAssignmentManager />
            </div>
          )}

          {/* Tab: Attendance Governance (Strictly View-Only) */}
          {activeTab === 'attendance' && (
            <div className="space-y-4">
              <AdminAttendanceViewer />
            </div>
          )}

          {/* Tab: Add Student Form */}
          {(activeTab === 'add-student' || activeTab === 'register') && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-[#252525] dark:text-white text-base">New Student Registration Form</h3>
                  <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                    Enroll student with department, course, semester, division, and socioeconomic factors.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('students')}
                  className="px-3.5 py-1.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B] dark:text-[#9DA39F] text-xs font-bold hover:bg-[#FAF9F5] dark:hover:bg-[#232926] cursor-pointer self-start sm:self-center shrink-0 min-h-[40px]"
                >
                  Back to Directory
                </button>
              </div>

              <StudentForm
                mode="admin-create"
                onSuccess={() => {
                  setTimeout(() => {
                    setActiveTab('students');
                  }, 1800);
                }}
                onCancel={() => setActiveTab('students')}
              />
            </div>
          )}

          {/* Tab: Add Faculty */}
          {activeTab === 'add-faculty' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-6 shadow-xs max-w-xl mx-auto text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] flex items-center justify-center mx-auto">
                  <UserPlus className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#252525] dark:text-white">Register Faculty & Assign Class</h3>
                  <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-1">
                    Create a new faculty mentor account with designated departmental class responsibility.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddFacultyModal(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold shadow-xs"
                >
                  Open Faculty Registration Modal
                </button>
              </div>

              <FacultyDirectory onOpenAddFaculty={() => setShowAddFacultyModal(true)} />
            </div>
          )}

          {/* Tab: Add Department & Academic Structure */}
          {(activeTab === 'add-department' || activeTab === 'structure') && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-5 shadow-xs flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#252525] dark:text-white">Academic Departments & Structure</h2>
                  <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                    Manage institutional departments, courses, semesters, and class divisions.
                  </p>
                </div>
              </div>
              <AcademicStructureManager />
            </div>
          )}

          {/* Tab 3: Full Edit Student Form (Admin) */}
          {activeTab === 'edit-student' && editingStudentData && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-[#252525] dark:text-white text-base break-words">
                    Editing Student Profile: {editingStudentData.fullName}
                  </h3>
                  <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                    Enrollment: <strong className="font-mono text-[#252525] dark:text-white break-anywhere">{editingStudentData.enrollmentNumber}</strong>
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingStudentData(null);
                    setActiveTab('students');
                  }}
                  className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-1.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B] dark:text-[#9DA39F] text-xs font-bold hover:bg-[#FAF9F5] dark:hover:bg-[#232926] cursor-pointer self-start sm:self-center shrink-0 min-h-[40px]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Return to Directory</span>
                </button>
              </div>

              <StudentForm
                initialData={editingStudentData}
                mode="admin-edit"
                onSuccess={() => {
                  setTimeout(() => {
                    setEditingStudentData(null);
                    setActiveTab('students');
                  }, 1500);
                }}
                onCancel={() => {
                  setEditingStudentData(null);
                  setActiveTab('students');
                }}
              />
            </div>
          )}

          {/* Tab: Reports & Export */}
          {activeTab === 'reports' && (
            <ReportCenter userRole="ADMIN" />
          )}

          {/* Tab: Audit Logs */}
          {activeTab === 'audit' && (
            <AuditLogViewer />
          )}

          {/* Tab: System Settings */}
          {activeTab === 'settings' && (
            <SystemSettingsPanel />
          )}
        </main>
      </div>

      {/* Intervention Modal for Urgent High Risk Students */}
      {interventionModalOpen && (
        <InterventionCreateModal
          isOpen={interventionModalOpen}
          onClose={() => {
            setInterventionModalOpen(false);
            setTargetStudentForIntervention(null);
          }}
          preselectedStudent={targetStudentForIntervention}
          onSuccess={() => {
            loadAnalytics();
          }}
        />
      )}

      {/* Faculty Registration Modal */}
      <FacultyManagementModal
        isOpen={showAddFacultyModal}
        onClose={() => setShowAddFacultyModal(false)}
        onFacultyCreated={() => {}}
      />
    </div>
  );
}
