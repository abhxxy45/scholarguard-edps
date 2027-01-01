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
import { AnimatedCounter, RevealSection } from '../components/animation/AnimatedPage';
import TiltCard3D from '../components/animation/TiltCard';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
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

  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState(null);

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
    <div className="min-h-screen bg-[#F7F5F5] text-[#171717] font-sans flex flex-col relative selection:bg-[#F8E9ED] selection:text-[#6D001A] transition-colors duration-200">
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

      <div className={`flex flex-col min-h-screen relative z-10 transition-all duration-300 ease-in-out ${sidebarOpen ? 'lg:pl-72' : 'lg:pl-0'}`}>
        <Navbar
          backendConnected={!loading}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          breadcrumb={getBreadcrumbTitle()}
          category="Administration"
        />

        <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto space-y-6">
          {(activeTab === 'analytics' || activeTab === 'dashboard') && (
            <div className="space-y-6">
              <div className="relative overflow-hidden rounded-xl bg-[#6D001A] border border-[#850020] p-6 sm:p-7 text-white shadow-xs">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-md bg-[#3A000D] text-[#F1D3DA] border border-[#850020]/40 text-xs font-medium mb-2">
                      <Shield className="w-3.5 h-3.5 text-[#F1D3DA] stroke-[2]" />
                      <span>Early Dropout Prediction System (EDPS)</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                      Welcome, Administrator {user?.fullName || ''}
                    </h1>
                    <p className="text-sm text-[#E3B4BC] mt-1 max-w-2xl leading-relaxed">
                      Institutional Governance • Monitor student census telemetry, automated dropout risk distributions, and faculty mentoring intervention compliance.
                    </p>
                  </div>

                  <div className="hidden lg:flex items-center space-x-3 bg-[#3A000D] border border-[#850020]/40 px-4 py-3 rounded-lg self-start md:self-center">
                    <div className="w-9 h-9 rounded-md bg-[#6D001A] flex items-center justify-center">
                      <BrainCircuit className="w-5 h-5 text-[#F1D3DA] stroke-[2]" />
                    </div>
                    <div className="text-left">
                      <div className="text-xs font-bold text-white uppercase tracking-wider">Predictive Inference</div>
                      <div className="text-xs text-[#E3B4DA] font-mono">KNN Engine Active</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#171717]">Institutional Key Performance Indicators</h2>
                  <p className="text-xs text-[#666666]">
                    Live telemetry across institutional census, ML prediction store, and mentoring plans.
                  </p>
                </div>
                <button
                  onClick={loadAnalytics}
                  disabled={analyticsLoading}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] text-xs font-semibold text-[#171717] hover:bg-[#F7F5F5] hover:text-[#6D001A] hover:border-[#6D001A] hover:-translate-y-0.5 active:translate-y-0.5 active:scale-95 transition-all shadow-2xs hover:shadow-xs disabled:opacity-50 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-[#6D001A]/30"
                  aria-label="Refresh Data"
                >
                  <RotateCcw className={`w-3.5 h-3.5 stroke-[2] transition-transform duration-500 ${analyticsLoading ? 'animate-spin text-[#6D001A]' : 'group-hover:rotate-180 text-[#666666] group-hover:text-[#6D001A]'}`} />
                  <span>Refresh Data</span>
                </button>
              </div>

              {analyticsError && (
                <div className="p-4 rounded-xl bg-[#F8E9ED] border border-[#6D001A]/30 text-[#6D001A] text-xs font-medium">
                  {analyticsError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-4">
                {/* 1: Total Students */}
                <RevealSection delay={0.1}>
                  <div className="edps-metric-card p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#666666] group-hover:text-[#6D001A] transition-colors truncate flex-1 min-w-0">
                        Total Students
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-[#F8E9ED] text-[#6D001A] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#6D001A] group-hover:text-white transition-all duration-200 shadow-2xs">
                        <Users className="w-4 h-4 stroke-[2]" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-[#171717] truncate">
                      <AnimatedCounter value={analytics?.totalStudents ?? 0} duration={1.5} />
                    </div>
                    <div className="text-[11px] text-[#666666] mt-1 truncate">
                      <span className="font-medium">Institutional Census</span>
                    </div>
                  </div>
                </RevealSection>

                {/* 2: High Risk */}
                <RevealSection delay={0.15}>
                  <div className="edps-metric-card card-risk-high p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#B84A4A] truncate flex-1 min-w-0">
                        High Risk
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-[#F8E9ED] text-[#B84A4A] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#B84A4A] group-hover:text-white transition-all duration-200 shadow-2xs">
                        <AlertTriangle className="w-4 h-4 stroke-[2]" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-[#B84A4A] truncate">
                      <AnimatedCounter value={analytics?.highRiskStudents ?? analytics?.highRiskPredictionsCount ?? analytics?.riskDistribution?.highRiskCount ?? 0} duration={1.5} />
                    </div>
                    <div className="text-[11px] text-[#B84A4A] mt-1 truncate">
                      <span className="font-semibold">Immediate Attention</span>
                    </div>
                  </div>
                </RevealSection>

                {/* 3: Moderate Risk */}
                <RevealSection delay={0.2}>
                  <div className="edps-metric-card card-risk-medium p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#C58A2A] truncate flex-1 min-w-0">
                        Moderate Risk
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-[#FAF4E8] text-[#C58A2A] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#C58A2A] group-hover:text-white transition-all duration-200 shadow-2xs">
                        <Activity className="w-4 h-4 stroke-[2]" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-[#C58A2A] truncate">
                      <AnimatedCounter value={analytics?.moderateRiskStudents ?? analytics?.riskDistribution?.mediumRiskCount ?? 0} duration={1.5} />
                    </div>
                    <div className="text-[11px] text-[#666666] mt-1 truncate">
                      <span className="font-medium">Preventive Monitoring</span>
                    </div>
                  </div>
                </RevealSection>

                {/* 4: Active Interventions */}
                <RevealSection delay={0.25}>
                  <div className="edps-metric-card p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#666666] group-hover:text-[#6D001A] transition-colors truncate flex-1 min-w-0">
                        Interventions
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-[#F8E9ED] text-[#6D001A] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#6D001A] group-hover:text-white transition-all duration-200 shadow-2xs">
                        <HeartHandshake className="w-4 h-4 stroke-[2]" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-[#171717] truncate">
                      <AnimatedCounter value={analytics?.activeInterventions ?? analytics?.inProgressInterventions ?? analytics?.totalInterventions ?? 0} duration={1.5} />
                    </div>
                    <div className="text-[11px] text-[#666666] mt-1 truncate">
                      <span className="font-medium">Mentoring Plans</span>
                    </div>
                  </div>
                </RevealSection>

                {/* 5: Recommendations */}
                <RevealSection delay={0.3}>
                  <div className="edps-metric-card p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#666666] group-hover:text-[#6D001A] transition-colors truncate flex-1 min-w-0">
                        Recommendations
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-[#F8E9ED] text-[#6D001A] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#6D001A] group-hover:text-white transition-all duration-200 shadow-2xs">
                        <Award className="w-4 h-4 stroke-[2]" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-[#171717] truncate">
                      <AnimatedCounter value={analytics?.totalRecommendations ?? 0} duration={1.5} />
                    </div>
                    <div className="text-[11px] text-[#666666] mt-1 truncate">
                      <span className="font-medium">Action Strategies</span>
                    </div>
                  </div>
                </RevealSection>

                {/* 6: ML Predictions */}
                <RevealSection delay={0.35}>
                  <div className="edps-metric-card p-4 sm:p-5 flex flex-col justify-between min-w-0 group cursor-default">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#666666] group-hover:text-[#6D001A] transition-colors truncate flex-1 min-w-0">
                        ML Predictions
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-[#F8E9ED] text-[#6D001A] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-[#6D001A] group-hover:text-white transition-all duration-200 shadow-2xs">
                        <BrainCircuit className="w-4 h-4 stroke-[2]" />
                      </div>
                    </div>
                    <div className="text-2xl font-black text-[#171717] truncate">
                      <AnimatedCounter value={analytics?.predictionsRun ?? analytics?.totalPredictionsCount ?? 0} duration={1.5} />
                    </div>
                    <div className="text-[11px] text-[#666666] mt-1 truncate">
                      <span className="font-medium">KNN Inference Active</span>
                    </div>
                  </div>
                </RevealSection>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="aurora-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-[#171717]">Institutional Dropout Risk Distribution</h3>
                      <p className="text-xs text-[#666666]">Total cohort classification evaluated by ML engine</p>
                    </div>
                  </div>
                  <RiskDistributionChart riskDistribution={analytics?.riskDistribution} />
                </div>

                <div className="aurora-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-[#171717]">Department Enrollment & Risk Breakdown</h3>
                      <p className="text-xs text-[#666666]">Comparative student census and critical dropout cases</p>
                    </div>
                  </div>
                  <DepartmentBarChart departmentStats={analytics?.departmentStats} />
                </div>
              </div>

              <div className="aurora-card p-6">
                <FacultyAcademicPerformanceChart
                  analytics={analytics}
                  cohortStudents={analytics?.urgentHighRiskStudents || []}
                  loading={analyticsLoading}
                />
              </div>

              <div className={`aurora-card overflow-hidden ${
                (analytics?.urgentHighRiskStudents?.length || 0) > 0 ? 'border-[#6D001A]/20' : ''
              }`}>
                <div className="px-4 sm:px-6 py-4 border-b border-[#E5E5E5] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#F0EDEDE]">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-xl bg-[#F8E9ED] text-[#6D001A] border border-[#6D001A]/30 flex items-center justify-center font-bold shrink-0">
                      <AlertTriangle className="w-4 h-4 stroke-[2]" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#171717]">
                        High Dropout Risk Students Requiring Immediate Intervention
                      </h3>
                      <p className="text-xs text-[#666666]">
                        Students crossing critical probability thresholds requiring mentoring or attendance plans
                      </p>
                    </div>
                  </div>
                  <span className="self-start sm:self-auto text-xs font-bold px-3 py-1 bg-[#F8E9ED] text-[#6D001A] border border-[#6D001A]/30 rounded-full">
                    {analytics?.urgentHighRiskStudents?.length || 0} Critical Cases
                  </span>
                </div>

                {(!analytics?.urgentHighRiskStudents || analytics.urgentHighRiskStudents.length === 0) ? (
                  <div className="p-10 text-center text-[#666666]">
                    <CheckCircle className="w-9 h-9 text-[#3F7D5A] mx-auto mb-2 opacity-90 stroke-[2]" />
                    <p className="text-sm font-semibold text-[#171717]">No High-Risk Students Detected</p>
                    <p className="text-xs text-[#666666] mt-0.5">All evaluated student cohorts are within stable academic risk thresholds.</p>
                  </div>
                ) : (
                  <>
                    <div className="block sm:hidden divide-y divide-[#E5E5E5] p-4 space-y-3">
                      {analytics.urgentHighRiskStudents.map((s) => (
                        <div key={s.studentId} className="pt-3 first:pt-0 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-bold text-xs text-[#171717]">{s.fullName}</div>
                              <div className="text-[10px] text-[#666666] font-mono">{s.enrollmentNumber}</div>
                              <div className="text-[11px] text-[#666666] mt-0.5">{s.departmentName || 'General'} • Sem {s.semester || 'N/A'}</div>
                            </div>
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold badge-high-risk shrink-0">
                              {formatRiskProbability(s.dropoutRiskProbability)} Risk
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {s.primaryRiskFactors && s.primaryRiskFactors.length > 0 ? (
                              s.primaryRiskFactors.map((rf, idx) => (
                                <span key={idx} className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-[#FFFFFF] text-[#666666] border border-[#E5E5E5]">
                                  {rf}
                                </span>
                              ))
                            ) : (
                              <span className="text-[10px] text-[#666666] italic">Multi-factor deficiency</span>
                            )}
                          </div>
                          <button
                            onClick={() => handleOpenIntervention(s)}
                            className="w-full flex items-center justify-center space-x-1.5 py-2.5 rounded-xl bg-[#6D001A] hover:bg-[#850020] text-white text-xs font-semibold shadow-xs cursor-pointer min-h-[44px]"
                          >
                            <PlusCircle className="w-3.5 h-3.5" />
                            <span>Initiate Intervention</span>
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="hidden sm:block overflow-x-auto">
                      <table className="w-full text-left text-xs text-[#171717]">
                        <thead className="bg-[#F0EDEE] text-[11px] uppercase tracking-wider text-[#666666] border-b border-[#E5E5E5]">
                          <tr>
                            <th className="px-6 py-3 font-semibold">Student Name & PRN</th>
                            <th className="px-4 py-3 font-semibold">Department / Sem</th>
                            <th className="px-4 py-3 font-semibold">Risk Probability</th>
                            <th className="px-4 py-3 font-semibold">Primary Risk Factors</th>
                            <th className="px-6 py-3 font-semibold text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5] bg-[#FFFFFF]">
                          {analytics.urgentHighRiskStudents.map((s) => (
                            <tr key={s.studentId} className="hover:bg-[#F0EDEE] transition-colors group">
                              <td className="px-6 py-3.5">
                                <div className="font-bold text-[#171717] group-hover:text-[#6D001A] transition-colors">{s.fullName}</div>
                                <div className="text-[11px] text-[#666666] font-mono">{s.enrollmentNumber}</div>
                              </td>
                              <td className="px-4 py-3.5">
                                <span className="font-semibold text-[#171717]">{s.departmentName || 'General'}</span>
                                <div className="text-[11px] text-[#666666]">Semester {s.semester || 'N/A'}</div>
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
                                        className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#FFFFFF] text-[#666666] border border-[#E5E5E5] group-hover:border-[#C4C4C4] transition-colors"
                                      >
                                        {rf}
                                      </span>
                                    ))
                                  ) : (
                                    <span className="text-[11px] text-[#666666] italic">Multi-factor academic deficiency</span>
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-3.5 text-right">
                                <button
                                  onClick={() => handleOpenIntervention(s)}
                                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#6D001A] hover:bg-[#850020] text-white text-xs font-semibold hover:-translate-y-0.5 active:translate-y-0.5 active:scale-95 transition-all shadow-xs hover:shadow-sm cursor-pointer min-h-[36px]"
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

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="aurora-card p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                    <div className="flex items-center space-x-2.5">
                      <div className="p-2 rounded-xl bg-[#6D001A] text-white shadow-2xs">
                        <Sparkles className="w-4 h-4 text-[#F8E9ED] stroke-[2]" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#171717]">Institutional AI Recommendations</h3>
                        <p className="text-[11px] text-[#666666]">Data-driven early intervention strategies</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#6D001A] bg-[#F8E9ED] border border-[#6D001A]/30 px-2.5 py-0.5 rounded-full">
                      Automated Insights
                    </span>
                  </div>

                  <div className="space-y-3 pt-1">
                    <div className="p-3.5 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5] flex items-center justify-between shadow-2xs">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-[#FAF4E8] text-[#C58A2A] flex items-center justify-center font-bold text-xs">
                          <Calendar className="w-4 h-4 stroke-[2]" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#171717]">Attendance Monitoring Plan</div>
                          <div className="text-[11px] text-[#666666]">Cohort attendance falling below 75% threshold</div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#850020]">Priority High</span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5] flex items-center justify-between shadow-2xs">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-[#F8E9ED] text-[#6D001A] flex items-center justify-center font-bold text-xs">
                          <HeartHandshake className="w-4 h-4 stroke-[2]" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#171717]">Academic Mentoring Support</div>
                          <div className="text-[11px] text-[#666666]">Assign faculty mentors for remedial subject reviews</div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#6D001A]">Active</span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5] flex items-center justify-between shadow-2xs">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-[#F0EDEE] text-[#3F7D5A] flex items-center justify-center font-bold text-xs">
                          <CheckSquare className="w-4 h-4 stroke-[2]" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-[#171717]">Socioeconomic Advisory</div>
                          <div className="text-[11px] text-[#666666]">Fee concession and scholarship guidance checks</div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#3F7D5A]">Recommended</span>
                    </div>
                  </div>
                </div>

                <div className="aurora-card p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                    <div className="flex items-center space-x-2.5">
                      <div className="p-2 rounded-xl bg-[#FFFFFF] text-[#6D001A] border border-[#E5E5E5]">
                        <History className="w-4 h-4 stroke-[2]" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#171717]">Recent System Activity</h3>
                        <p className="text-[11px] text-[#666666]">Traceable audit ledger entries</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab('audit')}
                      className="text-xs font-semibold text-[#6D001A] hover:text-[#850020] cursor-pointer"
                    >
                      View All Logs
                    </button>
                  </div>

                  {(!analytics?.recentActivities || analytics.recentActivities.length === 0) ? (
                    <div className="p-8 text-center text-[#666666] text-xs flex flex-col items-center justify-center space-y-1">
                      <History className="w-7 h-7 text-[#666666] mb-1 opacity-60 stroke-[1.8]" />
                      <span className="font-semibold text-[#171717]">No Recent Activity</span>
                      <span>System activity events will stream here automatically.</span>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {analytics.recentActivities.slice(0, 4).map((act) => (
                        <div
                          key={act.id}
                          className="flex items-start justify-between p-3 rounded-xl bg-[#FFFFFF] border border-[#E5E5E5] text-xs"
                        >
                          <div className="flex items-start space-x-2.5">
                            <div className="w-2 h-2 rounded-full bg-[#6D001A] mt-1.5 shrink-0" />
                            <div>
                              <div className="font-semibold text-[#171717]">{act.description}</div>
                              <span className="text-[10px] uppercase font-bold text-[#666666] bg-[#FFFFFF] px-1.5 py-0.5 rounded border border-[#E5E5E5] mt-0.5 inline-block">
                                {act.type || 'EVENT'}
                              </span>
                            </div>
                          </div>
                          <div className="text-[11px] text-[#666666] whitespace-nowrap ml-2">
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

          {(activeTab === 'students' || activeTab === 'directory') && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg font-extrabold text-[#171717]">Institutional Student Directory</h2>
                  <p className="text-xs text-[#666666]">
                    Filter by Department, Course, Semester, or Division to inspect class-level performance.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('add-student')}
                  className="inline-flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-[#6D001A] hover:bg-[#850020] text-white text-xs font-semibold shadow-xs cursor-pointer w-full sm:w-auto shrink-0 min-h-[40px]"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Add Student</span>
                </button>
              </div>
              <StudentDirectory allowFullEdit={true} onEditFull={handleFullEdit} />
            </div>
          )}

          {(activeTab === 'faculty' || activeTab === 'users') && (
            <div className="space-y-4">
              <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-4 shadow-xs gap-3">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 rounded-xl bg-[#F8E9ED] text-[#6D001A]">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#171717] uppercase tracking-wider">
                      Subject-Level Faculty Assignments
                    </h3>
                    <p className="text-[11px] text-[#666666]">
                      Assign specific courses and subjects to faculty mentors (Program + Division + Semester + Subject).
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('faculty-assignments')}
                  className="px-4 py-2 rounded-xl bg-[#6D001A] hover:bg-[#850020] text-white text-xs font-bold shadow-xs cursor-pointer flex items-center space-x-1.5 self-start sm:self-center"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Manage Subject Assignments</span>
                </button>
              </div>
              <FacultyDirectory onOpenAddFaculty={() => setShowAddFacultyModal(true)} />
            </div>
          )}

          {activeTab === 'faculty-assignments' && (
            <div className="space-y-4">
              <FacultySubjectAssignmentManager />
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="space-y-4">
              <AdminAttendanceViewer />
            </div>
          )}

          {(activeTab === 'add-student' || activeTab === 'register') && (
            <div className="space-y-4">
              <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-[#171717] text-base">New Student Registration Form</h3>
                  <p className="text-xs text-[#666666]">
                    Enroll student with department, course, semester, division, and socioeconomic factors.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('students')}
                  className="px-3.5 py-1.5 rounded-xl border border-[#E5E5E5] text-[#666666] text-xs font-bold hover:bg-[#F7F5F5] cursor-pointer self-start sm:self-center shrink-0 min-h-[40px]"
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

          {activeTab === 'add-faculty' && (
            <div className="space-y-4">
              <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 shadow-xs max-w-xl mx-auto text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#F8E9ED] text-[#6D001A] flex items-center justify-center mx-auto">
                  <UserPlus className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#171717]">Register Faculty & Assign Class</h3>
                  <p className="text-xs text-[#666666] mt-1">
                    Create a new faculty mentor account with designated departmental class responsibility.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddFacultyModal(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#6D001A] hover:bg-[#850020] text-white text-xs font-semibold shadow-xs"
                >
                  Open Faculty Registration Modal
                </button>
              </div>
              <FacultyDirectory onOpenAddFaculty={() => setShowAddFacultyModal(true)} />
            </div>
          )}

          {(activeTab === 'add-department' || activeTab === 'structure') && (
            <div className="space-y-4">
              <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-5 shadow-xs flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#171717]">Academic Departments & Structure</h2>
                  <p className="text-xs text-[#666666]">
                    Manage institutional departments, courses, semesters, and class divisions.
                  </p>
                </div>
              </div>
              <AcademicStructureManager />
            </div>
          )}

          {activeTab === 'edit-student' && editingStudentData && (
            <div className="space-y-4">
              <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-[#171717] text-base break-words">
                    Editing Student Profile: {editingStudentData.fullName}
                  </h3>
                  <p className="text-xs text-[#666666]">
                    Enrollment: <strong className="font-mono text-[#171717] break-anywhere">{editingStudentData.enrollmentNumber}</strong>
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingStudentData(null);
                    setActiveTab('students');
                  }}
                  className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-1.5 rounded-xl border border-[#E5E5E5] text-[#666666] text-xs font-bold hover:bg-[#F7F5F5] cursor-pointer self-start sm:self-center shrink-0 min-h-[40px]"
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

          {activeTab === 'reports' && (
            <ReportCenter userRole="ADMIN" />
          )}

          {activeTab === 'audit' && (
            <AuditLogViewer />
          )}

          {activeTab === 'settings' && (
            <SystemSettingsPanel />
          )}
        </main>
      </div>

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

      <FacultyManagementModal
        isOpen={showAddFacultyModal}
        onClose={() => setShowAddFacultyModal(false)}
        onFacultyCreated={() => {}}
      />
    </div>
  );
}


