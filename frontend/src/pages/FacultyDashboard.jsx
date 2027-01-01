import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/axiosClient';
import studentApi from '../api/studentApi';
import academicPerformanceApi from '../api/academicPerformanceApi';
import attendanceApi from '../api/attendanceApi';
import predictionApi from '../api/predictionApi';
import { dashboardApi } from '../api/dashboardApi';
import { notificationApi } from '../api/notificationApi';

import Navbar from '../components/Navbar';
import FacultyBottomNav from '../components/faculty/FacultyBottomNav';
import FacultyAcademicPerformanceChart from '../components/faculty/FacultyAcademicPerformanceChart';
import AssessmentTable from '../components/academic/AssessmentTable';
import SemesterPerformanceTable from '../components/academic/SemesterPerformanceTable';
import BacklogHistoryTable from '../components/academic/BacklogHistoryTable';
import AcademicDataEntryModal from '../components/academic/AcademicDataEntryModal';
import RiskDistributionChart from '../components/charts/RiskDistributionChart';
import ReportCenter from '../components/report/ReportCenter';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SyllabusManager from '../components/academic/SyllabusManager';
import FacultyAttendanceManager from '../components/academic/FacultyAttendanceManager';
import FacultyCourseNotesManager from '../components/academic/FacultyCourseNotesManager';
import FacultyRiskIntervention from '../components/faculty/FacultyRiskIntervention';

import {
  Award,
  Users,
  CheckSquare,
  Calendar,
  Send,
  Bell,
  FileText,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Search,
  User,
  PlusCircle,
  Shield,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  Mail,
  BookOpen,
  Layers,
  BarChart3,
  Check,
  HeartHandshake
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AnimatedCounter, RevealSection } from '../components/animation/AnimatedPage';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [materialsSubTab, setMaterialsSubTab] = useState('notes');
  const [communicationSubTab, setCommunicationSubTab] = useState('send-notice');
  const [performanceView, setPerformanceView] = useState('telemetry');

  const [analytics, setAnalytics] = useState(null);
  const [assignedClasses, setAssignedClasses] = useState([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState(null);

  const [selectedDivisionId, setSelectedDivisionId] = useState(null);
  const [cohortStudents, setCohortStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [directorySearch, setDirectorySearch] = useState('');

  const [academicLoading, setAcademicLoading] = useState(false);
  const [academicProgress, setAcademicProgress] = useState(null);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [semesterResults, setSemesterResults] = useState([]);
  const [backlogs, setBacklogs] = useState([]);
  const [latestPrediction, setLatestPrediction] = useState(null);

  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [recipientType, setRecipientType] = useState('CLASS');
  const [targetStudentId, setTargetStudentId] = useState('');
  const [noticeSending, setNoticeSending] = useState(false);
  const [noticeSuccess, setNoticeSuccess] = useState('');
  const [noticeError, setNoticeError] = useState('');

  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);

  const [authorizedTeachingSubjects, setAuthorizedTeachingSubjects] = useState([]);
  const [myTeachingSubjects, setMyTeachingSubjects] = useState([]);
  const [selectedSubjectAssignment, setSelectedSubjectAssignment] = useState(null);

  const [dataEntryOpen, setDataEntryOpen] = useState(false);
  const [dataEntryInitialType, setDataEntryInitialType] = useState('assessment');

  useEffect(() => {
    loadFacultyAnalytics(null);
    loadCohortStudents(null);
    loadNotifications();
    loadAuthorizedTeachingSubjects();
  }, []);

  const loadAuthorizedTeachingSubjects = async () => {
    try {
      const [authRes, mySubjectsRes] = await Promise.allSettled([
        attendanceApi.getFacultyAuthorizedSubjects(),
        attendanceApi.getMyTeachingSubjects()
      ]);

      if (authRes.status === 'fulfilled' && Array.isArray(authRes.value)) {
        setAuthorizedTeachingSubjects(authRes.value);
      }
      if (mySubjectsRes.status === 'fulfilled' && Array.isArray(mySubjectsRes.value)) {
        setMyTeachingSubjects(mySubjectsRes.value);
        if (mySubjectsRes.value.length > 0 && assignedClasses.length === 0) {
          const divMap = new Map();
          mySubjectsRes.value.forEach((s) => {
            if (s.divisionId && !divMap.has(s.divisionId)) {
              divMap.set(s.divisionId, {
                divisionId: s.divisionId,
                divisionName: s.divisionName,
                courseName: s.courseName || s.programName,
                studentCount: s.studentCount || 30
              });
            }
          });
          setAssignedClasses(Array.from(divMap.values()));
        }
      }
    } catch (e) {
      console.warn('Failed to load authorized teaching subjects:', e);
    }
  };

  const handleSelectClass = async (divId) => {
    setSelectedDivisionId(divId);
    await Promise.allSettled([
      loadFacultyAnalytics(divId),
      loadCohortStudents(divId)
    ]);
  };

  useEffect(() => {
    if (selectedStudent?.id && activeTab === 'performance') {
      loadStudentTelemetry(selectedStudent.id);
    }
  }, [selectedStudent?.id, activeTab]);

  const loadFacultyAnalytics = async (divId) => {
    try {
      setAnalyticsLoading(true);
      setAnalyticsError(null);
      const data = await dashboardApi.getFacultyDashboard(divId);
      setAnalytics(data);
      if (data?.assignedClasses && Array.isArray(data.assignedClasses)) {
        setAssignedClasses(data.assignedClasses);
      }
      if (data?.myTeachingSubjects && Array.isArray(data.myTeachingSubjects) && myTeachingSubjects.length === 0) {
        setMyTeachingSubjects(data.myTeachingSubjects);
      }
    } catch (err) {
      console.error('Failed to load faculty cohort analytics:', err);
      setAnalyticsError(err.response?.data?.message || 'Failed to load assigned class analytics.');
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const loadCohortStudents = async (divId) => {
    try {
      const params = { size: 100, sortBy: 'rollNumber', sortDir: 'asc' };
      if (divId) {
        params.divisionId = divId;
      }
      const res = await studentApi.searchStudents(params);
      const list = res?.data?.content || res?.content || (Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []));
      setCohortStudents(list);
      if (list.length > 0) {
        setSelectedStudent(list[0]);
      } else {
        setSelectedStudent(null);
      }
    } catch (e) {
      console.warn('Could not load authorized cohort students:', e);
      setCohortStudents([]);
    }
  };

  const loadStudentTelemetry = async (studentId) => {
    try {
      setAcademicLoading(true);
      const [prog, att, asmt, sems, bklg, pred] = await Promise.allSettled([
        academicPerformanceApi.getAcademicProgress(studentId),
        academicPerformanceApi.getAttendanceByStudent(studentId),
        academicPerformanceApi.getAssessmentsByStudent(studentId),
        academicPerformanceApi.getSemesterResultsByStudent(studentId),
        academicPerformanceApi.getBacklogsByStudent(studentId),
        predictionApi.getLatestPrediction(studentId)
      ]);

      if (prog.status === 'fulfilled') setAcademicProgress(prog.value);
      if (att.status === 'fulfilled') setAttendanceRecords(att.value || []);
      if (asmt.status === 'fulfilled') setAssessments(asmt.value || []);
      if (sems.status === 'fulfilled') setSemesterResults(sems.value || []);
      if (bklg.status === 'fulfilled') setBacklogs(bklg.value || []);
      if (pred.status === 'fulfilled') setLatestPrediction(pred.value || null);
    } catch (e) {
      console.warn('Failed to load student telemetry:', e);
    } finally {
      setAcademicLoading(false);
    }
  };

  const loadNotifications = async () => {
    try {
      setNotificationsLoading(true);
      const data = await notificationApi.getMyNotifications();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (e) {
      console.warn('Could not load notifications:', e);
      setNotifications([]);
    } finally {
      setNotificationsLoading(false);
    }
  };

  const handleSendNoticeSubmit = async (e) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeMessage.trim()) {
      setNoticeError('Please provide both notice title and message body.');
      return;
    }
    if (recipientType === 'STUDENT' && !targetStudentId) {
      setNoticeError('Please select a student recipient from your assigned class.');
      return;
    }

    setNoticeSending(true);
    setNoticeSuccess('');
    setNoticeError('');

    try {
      await notificationApi.sendNotice({
        title: noticeTitle.trim(),
        message: noticeMessage.trim(),
        recipientType,
        studentId: recipientType === 'STUDENT' ? Number(targetStudentId) : null,
        divisionId: selectedDivisionId || analytics?.selectedDivisionId || null
      });

      setNoticeSuccess(`Notice broadcasted successfully to ${recipientType === 'CLASS' ? 'all students in assigned class' : 'selected student'}.`);
      setNoticeTitle('');
      setNoticeMessage('');
      setTargetStudentId('');
      loadFacultyAnalytics(selectedDivisionId);
      loadNotifications();
    } catch (err) {
      setNoticeError(err.response?.data?.message || 'Failed to dispatch notice.');
    } finally {
      setNoticeSending(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (e) {
      console.warn('Failed to mark notification as read:', e);
    }
  };

  const formatRiskProbability = (prob) => {
    if (prob == null || prob === undefined || isNaN(prob)) return 'N/A Risk';
    let p = Number(prob);
    if (p > 0.0 && p <= 1.0) {
      p = p * 100;
    } else {
      while (p > 100) {
        p = p / 100;
      }
    }
    if (p === Math.round(p)) return `${Math.round(p)}% Risk`;
    return `${p.toFixed(1)}% Risk`;
  };

  const getBreadcrumbTitle = () => {
    switch (activeTab) {
      case 'attendance':
        return 'Student Attendance';
      case 'performance':
        return performanceView === 'reports' ? 'Reports & Export' : 'Academic Performance';
      case 'materials':
        return materialsSubTab === 'notes' ? 'Course Notes' : 'Course Syllabus';
      case 'communication':
        return communicationSubTab === 'send-notice' ? 'Send Notice' : 'Notifications';
      case 'risk':
        return 'Student Risk & Intervention';
      default:
        return 'Faculty Dashboard';
    }
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-[#F7F5F5] text-[#171717] font-sans flex flex-col relative transition-colors duration-200">
      <Navbar
        backendConnected={!analyticsLoading}
        breadcrumb={getBreadcrumbTitle()}
        category="Faculty Mentoring"
      />

      <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto space-y-6 pb-28 sm:pb-32">
        <div className="relative overflow-hidden rounded-2xl bg-[#6D001A] border border-[#850020] p-6 sm:p-7 text-white shadow-xs">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-md bg-[#3A000D] text-[#F1D3DA] border border-[#850020]/40 text-xs font-medium mb-2">
                <Award className="w-3.5 h-3.5 text-[#F1D3DA]" />
                <span>Authorized Class Cohort Supervision</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Welcome, {user?.fullName || 'Faculty Member'}
              </h1>
              <p className="text-xs sm:text-sm text-[#E3B4DA] mt-1 max-w-2xl leading-relaxed">
                Active View: <strong className="text-white">{analytics?.selectedDivisionName || 'All Assigned Classes'}</strong> • Department: <strong className="text-white">{analytics?.departmentName || 'Computer Science'}</strong> • Program: <strong className="text-white">{analytics?.assignedCourse || 'B.Sc.'}</strong>
              </p>
            </div>

            <div className="flex items-center space-x-3 bg-[#3A000D] border border-[#850020]/40 px-4 py-3 rounded-xl self-start md:self-center">
              <div className="w-10 h-10 rounded-lg bg-[#850020] flex items-center justify-center font-bold text-sm text-white">
                {myTeachingSubjects.length || (authorizedTeachingSubjects.length > 0 ? authorizedTeachingSubjects.length : 1)} SUB
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-white uppercase tracking-wider">
                  {selectedSubjectAssignment ? `${selectedSubjectAssignment.courseCode || 'Subject'} Selected` : 'Teaching Authority'}
                </div>
                <div className="text-xs text-[#F0EDEE] font-mono">
                  {selectedSubjectAssignment ? `${selectedSubjectAssignment.studentCount || 30} Active Students` : `${(myTeachingSubjects || []).reduce((acc, s) => acc + (s.studentCount || 0), 0) || cohortStudents.length} Enrolled Students`}
                </div>
              </div>
            </div>
          </div>
        </div>

        {analyticsLoading && (
          <LoadingSpinner size="lg" message="Loading assigned class cohort records..." />
        )}

        {analyticsError && (
          <div className="p-4 rounded-xl bg-[#F8E9ED] border border-[#6D001A]/30 text-[#6D001A] text-xs font-medium">
            {analyticsError}
          </div>
        )}

        {!analyticsLoading && (
          <>
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1: Cohort Strength */}
                <RevealSection delay={0.1}>
                  <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#E5E5E5] shadow-xs">
                    <div className="flex items-center justify-between text-[#666666] text-xs font-semibold uppercase">
                      <span>Cohort Strength</span>
                      <Users className="w-4 h-4 text-[#6D001A]" />
                    </div>
                    <div className="text-3xl font-black text-[#171717] mt-2">
                      <AnimatedCounter value={analytics?.totalCohortStudents ?? analytics?.totalStudents ?? cohortStudents.length} duration={1.5} />
                    </div>
                    <p className="text-[11px] text-[#666666] mt-1">
                      Assigned Class Enrolled
                    </p>
                  </div>
                </RevealSection>

                {/* 2: Average Attendance */}
                <RevealSection delay={0.15}>
                  <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#E5E5E5] shadow-xs">
                    <div className="flex items-center justify-between text-[#666666] text-xs font-semibold uppercase">
                      <span>Average Attendance</span>
                      <Calendar className="w-4 h-4 text-[#3F7D5A]" />
                    </div>
                    <div className="text-3xl font-black text-[#3F7D5A] mt-2">
                      {analytics?.cohortAverageAttendance != null ? `${analytics.cohortAverageAttendance}%` : (analytics?.overallAttendancePercentage != null ? `${analytics.overallAttendancePercentage}%` : '84.4%')}
                    </div>
                    <p className="text-[11px] text-[#666666] mt-1">
                      Lecture delivery compliance
                    </p>
                  </div>
                </RevealSection>

                {/* 3: Average SGPA */}
                <RevealSection delay={0.2}>
                  <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#E5E5E5] shadow-xs">
                    <div className="flex items-center justify-between text-[#666666] text-xs font-semibold uppercase">
                      <span>Average SGPA</span>
                      <TrendingUp className="w-4 h-4 text-[#850020]" />
                    </div>
                    <div className="text-3xl font-black text-[#850020] mt-2">
                      <AnimatedCounter value={analytics?.cohortAverageCgpa ?? analytics?.averageCgpa ?? 8.47} duration={1.5} />
                    </div>
                    <p className="text-[11px] text-[#666666] mt-1">
                      Class academic average
                    </p>
                  </div>
                </RevealSection>

                {/* 4: High-Risk Students */}
                <RevealSection delay={0.25}>
                  <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#E5E5E5] shadow-xs">
                    <div className="flex items-center justify-between text-[#666666] text-xs font-semibold uppercase">
                      <span>High-Risk Students</span>
                      <AlertTriangle className="w-4 h-4 text-[#B84A4A]" />
                    </div>
                    <div className="text-3xl font-black text-[#B84A4A] mt-2">
                      <AnimatedCounter value={analytics?.riskDistribution?.highRiskCount ?? analytics?.riskDistribution?.HIGH ?? analytics?.highRiskAlerts?.length ?? 0} duration={1.5} />
                    </div>
                    <p className="text-[11px] text-[#B84A4A] font-medium mt-1">
                      Requires mentor intervention
                    </p>
                  </div>
                </RevealSection>
              </div>

                <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-5 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E5E5E5] gap-2">
                    <div className="flex items-center space-x-2.5">
                      <div className="p-2 rounded-xl bg-[#F8E9ED] text-[#6D001A]">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-black text-[#171717] uppercase tracking-wider">
                          MY TEACHING SUBJECTS
                        </h2>
                        <p className="text-[11px] text-[#666666]">
                          Select a course to filter analytics, take classroom attendance, or view notes.
                        </p>
                      </div>
                    </div>

                    {(myTeachingSubjects || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSubjectAssignment(null);
                          handleSelectClass(null);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          selectedSubjectAssignment === null
                            ? 'bg-[#6D001A] text-white shadow-xs'
                            : 'bg-[#F0EDEE] text-[#666666] border border-[#E5E5E5] hover:text-[#171717]'
                        }`}
                      >
                        View All Teaching Subjects
                      </button>
                    )}
                  </div>

                  {(myTeachingSubjects || []).length === 0 ? (
                    <div className="p-6 text-center text-[#666666] text-xs">
                      <BookOpen className="w-8 h-8 mx-auto opacity-30 text-[#6D001A] mb-2" />
                      <div>Loading assigned teaching subjects...</div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {(myTeachingSubjects || []).map((sub) => {
                        const isSelected = selectedSubjectAssignment?.id === sub.id || selectedDivisionId === sub.divisionId;
                        return (
                          <div
                            key={sub.id || sub.assignmentId}
                            onClick={() => {
                              setSelectedSubjectAssignment(sub);
                              handleSelectClass(sub.divisionId);
                            }}
                            className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                              isSelected
                                ? 'border-[#6D001A] bg-[#F8E9ED] shadow-xs ring-1 ring-[#6D001A]/20'
                                : 'border-[#E5E5E5] bg-[#FFFFFF] hover:border-[#6D001A]/40 hover:shadow-2xs'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#F0EDEE] text-[#6D001A] border border-[#C5A7AC]">
                                  {sub.subjectCode || sub.courseCode || 'SUB'}
                                </span>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                  sub.todayAttendanceStatus === 'TAKEN'
                                    ? 'text-[#6D001A] bg-[#E8F3EE] border-[#74D5A4]/40'
                                    : 'text-[#850020] bg-[#FFF5F2] border-[#850020]/30'
                                }`}>
                                  {sub.todayAttendanceStatus === 'TAKEN' ? 'Today: Taken' : 'Today: Not Taken'}
                                </span>
                              </div>
                              <h3 className="font-bold text-sm text-[#171717] leading-snug">
                                {sub.subjectName || sub.courseName}
                              </h3>
                              <p className="text-[11px] text-[#666666] mt-1">
                                {sub.courseName || 'Program'} · Div {sub.divisionName} · Semester {sub.semesterNumber || 1}
                              </p>

                              <div className="grid grid-cols-2 gap-2 mt-3 pt-2 border-t border-[#E5E5E5]/60">
                                <div className="flex items-center space-x-1.5 text-xs text-[#666666]">
                                  <Users className="w-3.5 h-3.5 text-[#6D001A]" />
                                  <span className="font-semibold text-[#171717]">{sub.studentCount || 30}</span>
                                  <span className="text-[10px]">Students</span>
                                </div>
                                <div className="text-right text-xs font-mono font-bold text-[#6D001A]">
                                  {sub.attendancePercentage != null ? `${sub.attendancePercentage}%` : '85%'} Avg
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center space-x-2 pt-2 border-t border-[#E5E5E5]">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedSubjectAssignment(sub);
                                  handleSelectClass(sub.divisionId);
                                  setActiveTab('attendance');
                                }}
                                className="flex-1 px-3 py-1.5 rounded-lg bg-[#6D001A] hover:bg-[#850020] text-white text-xs font-bold shadow-xs flex items-center justify-center space-x-1.5 cursor-pointer"
                              >
                                <Calendar className="w-3.5 h-3.5" />
                                <span>Take Attendance</span>
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedSubjectAssignment(sub);
                                  handleSelectClass(sub.divisionId);
                                  setActiveTab('materials');
                                  setMaterialsSubTab('notes');
                                }}
                                className="px-3 py-1.5 rounded-lg border border-[#E5E5E5] hover:bg-[#F7F5F5] text-[#666666] text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>Notes</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 shadow-xs lg:col-span-1 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                      <h3 className="text-sm font-bold text-[#171717]">Cohort Risk Profile</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#F0EDEE] text-[#666666] font-mono">
                        KNN Model
                      </span>
                    </div>
                    <RiskDistributionChart riskDistribution={analytics?.riskDistribution} />
                  </div>

                  <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 shadow-xs lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                      <div>
                        <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
                          <AlertTriangle className="w-4 h-4 text-[#B84A4A]" />
                          <span>High-Risk Students in Assigned Class</span>
                        </h3>
                        <p className="text-xs text-[#666666]">
                          Students requiring faculty mentoring or attendance recovery · latest KNN risk score
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('risk')}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#6D001A] hover:bg-[#850020] text-white text-[11px] font-bold cursor-pointer min-h-[38px]"
                      >
                        <HeartHandshake className="w-3.5 h-3.5" />
                        <span>Open Risk Center</span>
                      </button>
                    </div>

                    {analytics?.highRiskAlerts && analytics.highRiskAlerts.length > 0 ? (
                      <div className="divide-y divide-[#E5E5E5]">
                        {analytics.highRiskAlerts.map((alert, idx) => (
                          <div key={idx} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center space-x-3 min-w-0">
                              <div className="w-9 h-9 rounded-xl bg-[#F8E9ED] text-[#B84A4A] flex items-center justify-center font-bold text-xs shrink-0">
                                {alert.studentName ? alert.studentName.charAt(0) : 'S'}
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-xs text-[#171717] truncate">
                                  {alert.studentName}
                                </div>
                                <div className="text-[11px] text-[#666666] font-mono break-anywhere">
                                  Roll: {alert.rollNumber || alert.rollNo || alert.enrollmentNumber || '—'} • Attn: {alert.attendancePercentage != null ? `${alert.attendancePercentage}%` : 'N/A'}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 sm:justify-end shrink-0">
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F8E9ED] text-[#B84A4A] border border-[#F0D5D5] dark:border-[#6B2F2F] whitespace-nowrap">
                                {alert.dropoutProbability != null ? formatRiskProbability(alert.dropoutProbability) : 'High Risk'}
                              </span>
                              <button
                                onClick={() => {
                                  const match = cohortStudents.find((s) => s.id === alert.studentId);
                                  if (match) setSelectedStudent(match);
                                  setActiveTab('performance');
                                }}
                                className="text-xs font-semibold text-[#6D001A] hover:underline cursor-pointer whitespace-nowrap"
                              >
                                Inspect Telemetry
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-xs text-[#666666]">
                        No high-risk students flagged in this assigned class cohort.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'attendance' && (
              <div className="space-y-6">
                <FacultyAttendanceManager
                  initialSubjectId={selectedSubjectAssignment?.subjectId || selectedSubjectAssignment?.courseId || selectedSubjectAssignment?.id}
                  initialDivisionId={selectedSubjectAssignment?.divisionId}
                />
              </div>
            )}

            {activeTab === 'performance' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E5E5E5] gap-3">
                  <div>
                    <h2 className="text-base font-bold text-[#171717] flex items-center space-x-2">
                      <Award className="w-5 h-5 text-[#6D001A]" />
                      <span>Cohort Academic Performance & Telemetry</span>
                    </h2>
                    <p className="text-xs text-[#666666]">
                      Evaluate marks, view term grade distribution, or generate institutional cohort reports
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => setPerformanceView('telemetry')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        performanceView === 'telemetry'
                          ? 'bg-[#6D001A] text-white shadow-xs'
                          : 'bg-[#FFFFFF] border border-[#E5E5E5] text-[#666666] hover:text-[#171717]'
                      }`}
                    >
                      Class Telemetry
                    </button>
                    <button
                      type="button"
                      onClick={() => setPerformanceView('reports')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
                        performanceView === 'reports'
                          ? 'bg-[#6D001A] text-white shadow-xs'
                          : 'bg-[#FFFFFF] border border-[#E5E5E5] text-[#666666] hover:text-[#171717]'
                      }`}
                    >
                      <BarChart3 className="w-3.5 h-3.5" />
                      <span>Reports & Export</span>
                    </button>
                  </div>
                </div>

                {performanceView === 'reports' ? (
                  <ReportCenter
                    userRole="FACULTY"
                    assignedDivisionId={selectedDivisionId}
                    assignedClasses={assignedClasses.length > 0 ? assignedClasses : (analytics?.assignedClasses || [])}
                  />
                ) : (
                  <>
                    <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 shadow-xs">
                      <FacultyAcademicPerformanceChart
                        analytics={analytics}
                        cohortStudents={cohortStudents}
                        loading={analyticsLoading}
                      />
                    </div>

                    <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-5 shadow-xs space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center space-x-3 w-full sm:w-auto">
                          <div className="w-10 h-10 rounded-xl bg-[#F8E9ED] text-[#6D001A] flex items-center justify-center font-bold shrink-0">
                            <User className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-semibold text-[#666666] uppercase">Select Authorized Student</div>
                            <select
                              value={selectedStudent?.id || ''}
                              onChange={(e) => {
                                const found = cohortStudents.find((s) => s.id === Number(e.target.value));
                                if (found) setSelectedStudent(found);
                              }}
                              className="mt-1 text-xs font-bold p-2 rounded-xl border border-[#E5E5E5] bg-[#F0EDEE] text-[#171717] w-full sm:w-auto sm:min-w-[240px] max-w-full truncate"
                            >
                              {cohortStudents.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.fullName} ({s.rollNumber})
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setDataEntryInitialType('assessment');
                            setDataEntryOpen(true);
                          }}
                          className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#6D001A] hover:bg-[#850020] text-white text-xs font-semibold shadow-xs cursor-pointer"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>Record Marks / Evaluation</span>
                        </button>
                      </div>

                      {selectedStudent && (
                        <div className="pt-3 border-t border-[#E5E5E5] grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                          <div>
                            <span className="text-[10px] text-[#666666] uppercase font-bold">Student Name</span>
                            <div className="font-bold text-[#171717]">{selectedStudent.fullName}</div>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#666666] uppercase font-bold">Roll Number</span>
                            <div className="font-mono font-bold text-[#6D001A]">{selectedStudent.rollNumber}</div>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#666666] uppercase font-bold">Program / Dept</span>
                            <div className="text-[#171717]">{selectedStudent.departmentCode || selectedStudent.departmentName || 'Computer Science'}</div>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#666666] uppercase font-bold">Division / Term</span>
                            <div className="text-[#171717]">Div {selectedStudent.divisionName || 'A'} • Sem {selectedStudent.semesterNumber || 1}</div>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#666666] uppercase font-bold">Attendance</span>
                            <div className="font-bold font-mono text-[#3F7D5A]">{selectedStudent.attendancePercentage != null ? `${Number(selectedStudent.attendancePercentage).toFixed(1)}%` : '85.0%'}</div>
                          </div>
                        </div>
                      )}
                    </div>

                    {academicLoading ? (
                      <LoadingSpinner size="md" message="Loading student evaluations and ML risk indicators..." />
                    ) : (
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <h3 className="text-sm font-bold text-[#171717]">Internal Assessments, Unit Tests & Practical Marks</h3>
                          <AssessmentTable assessments={assessments} isStaff={true} />
                        </div>

                        <div className="space-y-2">
                          <h3 className="text-sm font-bold text-[#171717]">Semester Examination Progression</h3>
                          <SemesterPerformanceTable semesterResults={semesterResults} />
                        </div>

                        <div className="space-y-2">
                          <h3 className="text-sm font-bold text-[#171717]">Backlog Registry</h3>
                          <BacklogHistoryTable backlogs={backlogs} />
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {activeTab === 'materials' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-3">
                  <button
                    type="button"
                    onClick={() => setMaterialsSubTab('notes')}
                    className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      materialsSubTab === 'notes'
                        ? 'bg-[#6D001A] text-white shadow-xs'
                        : 'bg-[#FFFFFF] border border-[#E5E5E5] text-[#666666] hover:text-[#171717]'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Course Notes Handouts</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMaterialsSubTab('syllabus')}
                    className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      materialsSubTab === 'syllabus'
                        ? 'bg-[#6D001A] text-white shadow-xs'
                        : 'bg-[#FFFFFF] border border-[#E5E5E5] text-[#666666] hover:text-[#171717]'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Course Syllabus Directory</span>
                  </button>
                </div>

                {materialsSubTab === 'notes' ? (
                  <FacultyCourseNotesManager />
                ) : (
                  <SyllabusManager />
                )}
              </div>
            )}

            {activeTab === 'risk' && (
              <FacultyRiskIntervention
                onInterventionChanged={() => {
                  loadFacultyAnalytics(selectedDivisionId);
                  loadCohortStudents(selectedDivisionId);
                }}
              />
            )}

            {activeTab === 'communication' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E5E5] pb-3">
                  <button
                    type="button"
                    onClick={() => setCommunicationSubTab('send-notice')}
                    className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      communicationSubTab === 'send-notice'
                        ? 'bg-[#6D001A] text-white shadow-xs'
                        : 'bg-[#FFFFFF] border border-[#E5E5E5] text-[#666666] hover:text-[#171717]'
                    }`}
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Notice</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCommunicationSubTab('notifications')}
                    className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all relative ${
                      communicationSubTab === 'notifications'
                        ? 'bg-[#6D001A] text-white shadow-xs'
                        : 'bg-[#FFFFFF] border border-[#E5E5E5] text-[#666666] hover:text-[#171717]'
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                    <span>System Notifications</span>
                    {unreadNotificationsCount > 0 && (
                      <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-[#B84A4A] text-white shadow-xs">
                        {unreadNotificationsCount}
                      </span>
                    )}
                  </button>
                </div>

                {communicationSubTab === 'send-notice' && (
                  <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 shadow-xs max-w-2xl mx-auto">
                    <div className="flex items-center space-x-3 pb-4 border-b border-[#E5E5E5]">
                      <div className="w-10 h-10 rounded-xl bg-[#F8E9ED] text-[#6D001A] flex items-center justify-center">
                        <Send className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#171717]">Broadcast Academic Notice</h3>
                        <p className="text-xs text-[#666666]">
                          Send official notices to your assigned class cohort or an individual student
                        </p>
                      </div>
                    </div>

                    {noticeSuccess && (
                      <div className="mt-4 p-3 rounded-xl bg-[#F0EDEE] border border-[#C5A7AC] text-[#3F7D5A] text-xs font-medium flex items-center space-x-2">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{noticeSuccess}</span>
                      </div>
                    )}

                    {noticeError && (
                      <div className="mt-4 p-3 rounded-xl bg-[#F8E9ED] border border-[#6D001A]/30 text-[#B84A4A] text-xs font-medium">
                        {noticeError}
                      </div>
                    )}

                    <form onSubmit={handleSendNoticeSubmit} className="mt-5 space-y-4 text-xs">
                      <div>
                        <label className="block font-semibold text-[#171717] mb-1.5">Recipient Scope</label>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setRecipientType('CLASS')}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                              recipientType === 'CLASS'
                                ? 'border-[#6D001A] bg-[#F8E9ED] shadow-xs'
                                : 'border-[#E5E5E5]'
                            }`}
                          >
                            <div className="font-bold text-[#171717]">Assigned Class</div>
                            <div className="text-[10px] text-[#666666]">{analytics?.selectedDivisionName || 'Entire Class Cohort'}</div>
                          </button>

                          <button
                            type="button"
                            onClick={() => setRecipientType('STUDENT')}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                              recipientType === 'STUDENT'
                                ? 'border-[#6D001A] bg-[#F8E9ED] shadow-xs'
                                : 'border-[#E5E5E5]'
                            }`}
                          >
                            <div className="font-bold text-[#171717]">Individual Student</div>
                            <div className="text-[10px] text-[#666666]">Specific student in assigned class</div>
                          </button>
                        </div>
                      </div>

                      {recipientType === 'STUDENT' && (
                        <div>
                          <label className="block font-semibold text-[#171717] mb-1">Select Student</label>
                          <select
                            value={targetStudentId}
                            onChange={(e) => setTargetStudentId(e.target.value)}
                            required={recipientType === 'STUDENT'}
                            className="w-full text-xs p-2.5 rounded-xl border border-[#E5E5E5] bg-[#F0EDEE] text-[#171717]"
                          >
                            <option value="">-- Choose Student --</option>
                            {cohortStudents.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.fullName} ({s.rollNumber})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div>
                        <label className="block font-semibold text-[#171717] mb-1">Notice Title *</label>
                        <input
                          type="text"
                          placeholder="e.g. Attendance Advisory: Extra Lecture Tomorrow"
                          value={noticeTitle}
                          onChange={(e) => setNoticeTitle(e.target.value)}
                          required
                          className="w-full text-xs p-2.5 rounded-xl border border-[#E5E5E5] bg-[#F0EDEE] text-[#171717]"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-[#171717] mb-1">Message Body *</label>
                        <textarea
                          rows="4"
                          placeholder="Compose official notification for students..."
                          value={noticeMessage}
                          onChange={(e) => setNoticeMessage(e.target.value)}
                          required
                          className="w-full text-xs p-2.5 rounded-xl border border-[#E5E5E5] bg-[#F0EDEE] text-[#171717]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={noticeSending}
                        className="w-full py-2.5 rounded-xl bg-[#6D001A] hover:bg-[#850020] text-white text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
                      >
                        {noticeSending ? 'Dispatching Notice...' : 'Send Notice Now'}
                      </button>
                    </form>
                  </div>
                )}

                {communicationSubTab === 'notifications' && (
                  <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-2xl p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#E5E5E5]">
                      <h3 className="text-sm font-bold text-[#171717] flex items-center space-x-2">
                        <Bell className="w-4 h-4 text-[#6D001A]" />
                        <span>System Notifications & Advisories</span>
                      </h3>
                      <button
                        onClick={loadNotifications}
                        className="text-xs font-semibold text-[#6D001A] hover:text-[#850020] hover:underline cursor-pointer"
                      >
                        Refresh
                      </button>
                    </div>

                    {notificationsLoading ? (
                      <div className="p-8 flex justify-center items-center">
                        <LoadingSpinner message="Loading notifications..." />
                      </div>
                    ) : notifications.length > 0 ? (
                      <div className="divide-y divide-[#E5E5E5]">
                        {notifications.map((item) => (
                          <div key={item.id} className="py-3.5 flex items-start justify-between gap-3">
                            <div className="flex items-start space-x-3">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                item.isRead ? 'bg-[#F0EDEE] text-[#666666]' : 'bg-[#F8E9ED] text-[#6D001A]'
                              }`}>
                                <Bell className="w-4 h-4" />
                              </div>
                              <div>
                                <h4 className={`text-xs ${item.isRead ? 'font-medium text-[#666666]' : 'font-bold text-[#171717]'}`}>
                                  {item.title}
                                </h4>
                                <p className="text-[11px] text-[#666666] mt-0.5">
                                  {item.message}
                                </p>
                                <span className="text-[10px] text-[#A3A3A3] font-mono mt-1 block">
                                  {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Recent'}
                                </span>
                              </div>
                            </div>

                            {!item.isRead && (
                              <button
                                onClick={() => handleMarkAsRead(item.id)}
                                className="text-[11px] font-semibold text-[#6D001A] hover:text-[#850020] hover:underline shrink-0 cursor-pointer"
                              >
                                Mark Read
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-xs text-[#666666]">
                        No unread alerts or notifications found.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      <FacultyBottomNav
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        unreadCount={unreadNotificationsCount}
      />

      {dataEntryOpen && (
        <AcademicDataEntryModal
          isOpen={dataEntryOpen}
          onClose={() => {
            setDataEntryOpen(false);
            if (selectedStudent?.id) {
              loadStudentTelemetry(selectedStudent.id);
            }
          }}
          student={selectedStudent}
          initialStudent={selectedStudent}
          studentId={selectedStudent?.id}
          defaultType={dataEntryInitialType}
          initialType={dataEntryInitialType}
          onSuccess={() => {
            if (selectedStudent?.id) {
              loadStudentTelemetry(selectedStudent.id);
            }
          }}
        />
      )}
    </div>
  );
}


