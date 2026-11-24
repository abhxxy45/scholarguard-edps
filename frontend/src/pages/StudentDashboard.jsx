import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import studentApi from '../api/studentApi';
import academicPerformanceApi from '../api/academicPerformanceApi';
import predictionApi from '../api/predictionApi';
import { dashboardApi } from '../api/dashboardApi';
import { recommendationApi } from '../api/recommendationApi';
import { interventionApi } from '../api/interventionApi';
import courseNoteApi from '../api/courseNoteApi';

import Navbar from '../components/Navbar';
import StudentBottomNav from '../components/student/StudentBottomNav';
import StudentProfileCard from '../components/student/StudentProfileCard';
import StudentForm from '../components/student/StudentForm';
import AcademicOverviewCard from '../components/academic/AcademicOverviewCard';
import AttendanceTable from '../components/academic/AttendanceTable';
import AssessmentTable from '../components/academic/AssessmentTable';
import SemesterPerformanceTable from '../components/academic/SemesterPerformanceTable';
import BacklogHistoryTable from '../components/academic/BacklogHistoryTable';
import CurriculumViewer from '../components/academic/CurriculumViewer';
import AcademicProgressionBarChart from '../components/charts/AcademicProgressionBarChart';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StudentAttendanceViewer from '../components/student/StudentAttendanceViewer';

import RecommendationList from '../components/recommendation/RecommendationList';
import InterventionTable from '../components/intervention/InterventionTable';

import {
  Sparkles,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  RotateCcw,
  BookOpen,
  ArrowUpRight,
  FileText,
  Download,
  Eye,
  Loader2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Primary 5-item bottom nav mapping:
  // 'dashboard' | 'attendance' | 'academic' | 'recommendations' | 'profile'
  // Sub-views: 'edit-profile'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [academicSubTab, setAcademicSubTab] = useState('assessments'); // 'assessments' | 'semesters' | 'backlogs'

  // Data states
  const [studentProfile, setStudentProfile] = useState(null);
  const [academicProgress, setAcademicProgress] = useState(null);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [semesterResults, setSemesterResults] = useState([]);
  const [backlogs, setBacklogs] = useState([]);
  const [latestPrediction, setLatestPrediction] = useState(null);
  const [studentDashboard, setStudentDashboard] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [interventions, setInterventions] = useState([]);

  // Integrated Course Notes state
  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [notesFeedback, setNotesFeedback] = useState(null);
  const [activePdfAction, setActivePdfAction] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  

  useEffect(() => {
    loadAllStudentData();
  }, []);

  const loadAllStudentData = async () => {
    try {
      setLoading(true);
      setError('');

      // 1. Student Profile
      const profileRes = await studentApi.getMyProfile();
      const profile = profileRes?.data || profileRes;
      setStudentProfile(profile);

      // 2. Student Dashboard Aggregated DTO
      try {
        const dData = await dashboardApi.getStudentDashboard();
        setStudentDashboard(dData);
        if (dData?.recommendations) {
          setRecommendations(dData.recommendations);
        }
        if (dData?.interventions) {
          setInterventions(dData.interventions);
        }
      } catch (e) {
        console.warn('Could not load student dashboard aggregate:', e);
      }

      // 3. Course Notes for Student
      try {
        setLoadingNotes(true);
        const notesData = await courseNoteApi.getMyNotes();
        setNotes(Array.isArray(notesData) ? notesData : []);
      } catch (e) {
        console.warn('Could not load course notes:', e);
      } finally {
        setLoadingNotes(false);
      }

      if (profile && profile.id) {
        // 4. Academic Progress Summary
        try {
          const progress = await academicPerformanceApi.getMyAcademicProgress();
          setAcademicProgress(progress);
        } catch (e) {
          console.warn('Could not load academic progress:', e);
        }

        // 5. Attendance Records
        try {
          const att = await academicPerformanceApi.getAttendanceByStudent(profile.id);
          setAttendanceRecords(att || []);
        } catch (e) {
          console.warn('Could not load attendance:', e);
        }

        // 6. Assessments
        try {
          const asmt = await academicPerformanceApi.getAssessmentsByStudent(profile.id);
          setAssessments(asmt || []);
        } catch (e) {
          console.warn('Could not load assessments:', e);
        }

        // 7. Semester Results
        try {
          const sems = await academicPerformanceApi.getSemesterResultsByStudent(profile.id);
          setSemesterResults(sems || []);
        } catch (e) {
          console.warn('Could not load semester results:', e);
        }

        // 8. Backlogs
        try {
          const bklg = await academicPerformanceApi.getBacklogsByStudent(profile.id);
          setBacklogs(bklg || []);
        } catch (e) {
          console.warn('Could not load backlogs:', e);
        }

        // 9. ML Prediction
        try {
          const pred = await predictionApi.getMyLatestPrediction();
          setLatestPrediction(pred);
        } catch (e) {
          console.warn('No existing prediction found for student:', e);
        }

        // 10. Recommendations list - auto-generate if empty
        try {
          let recs = await recommendationApi.getMyRecommendations();
          if (!recs || recs.length === 0) {
            try {
              recs = await recommendationApi.generateRecommendations(profile.id);
            } catch (genErr) {
              console.warn('Could not generate recommendations:', genErr);
            }
          }
          setRecommendations(recs || []);
        } catch (e) {
          console.warn('Could not load recommendations:', e);
        }

        // 11. Interventions list
        try {
          const invs = await interventionApi.getMyStudentInterventions();
          setInterventions(invs || []);
        } catch (e) {
          console.warn('Could not load interventions:', e);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load student portal records.');
    } finally {
      setLoading(false);
    }
  };

  const getRiskDetails = () => {
    const rawRisk = latestPrediction?.riskLevel || studentDashboard?.currentRiskLevel || (academicProgress?.attendanceStatus === 'CRITICAL' ? 'HIGH' : 'LOW');
    const risk = String(rawRisk).toUpperCase();
    const rawVal = latestPrediction?.dropoutRiskProbability != null
      ? latestPrediction.dropoutRiskProbability
      : studentDashboard?.currentRiskProbability;
    let prob = '14';
    if (rawVal != null && !isNaN(rawVal)) {
      const v = Number(rawVal);
      prob = (v > 1.0 ? v : v * 100).toFixed(0);
    }

    if (risk.includes('HIGH') || risk.includes('CRITICAL')) {
      return {
        level: 'HIGH RISK',
        color: 'text-[#B84A4A] dark:text-[#FFA3A3]',
        bg: 'bg-[#FAF0F0] dark:bg-[#381E1E]',
        border: 'border-[#EABBBB] dark:border-[#6B2F2F]',
        badgeBg: 'bg-[#B84A4A] dark:bg-[#C95C5C] text-white border-[#9E3F3F] dark:border-[#B84A4A]',
        probability: `${prob}%`,
        icon: AlertTriangle,
        iconColor: 'text-[#B84A4A] dark:text-[#FFA3A3]',
        title: 'Elevated Academic Risk Detected',
        subtitle: 'Dropout risk indicators are elevated. We strongly encourage scheduling a session with your faculty mentor to plan recovery steps.'
      };
    } else if (risk.includes('MED') || risk.includes('MODERATE')) {
      return {
        level: 'MODERATE RISK',
        color: 'text-[#C58A2A] dark:text-[#F2BE63]',
        bg: 'bg-[#FAF4E8] dark:bg-[#332A18]',
        border: 'border-[#ECD09D] dark:border-[#66532B]',
        badgeBg: 'bg-[#F2C94C] dark:bg-[#F2C94C] text-black border-[#D9AE2F] dark:border-[#D9AE2F]',
        probability: `${prob}%`,
        icon: AlertCircle,
        iconColor: 'text-[#C58A2A] dark:text-[#F2BE63]',
        title: 'Moderate Risk Advisory',
        subtitle: 'Moderate risk indicators observed. Improving lecture attendance and unit test performance will help maintain safe standing.'
      };
    } else {
      return {
        level: 'LOW RISK',
        color: 'text-[#3F7D5A] dark:text-[#74D5A4]',
        bg: 'bg-[#F0F5F2] dark:bg-[#1A3326]',
        border: 'border-[#C2D9CD] dark:border-[#2C5943]',
        badgeBg: 'bg-[#3F7D5A] dark:bg-[#3F7D5A] text-white border-[#2F6B57] dark:border-[#2F6B57]',
        probability: `${prob}%`,
        icon: CheckCircle,
        iconColor: 'text-[#3F7D5A] dark:text-[#74D5A4]',
        title: 'Good Academic Standing',
        subtitle: 'Excellent progress!'
      };
    }
  };

  const handleViewNote = async (noteId) => {
    if (activePdfAction) return;
    setActivePdfAction({ noteId, action: 'view' });
    try {
      setNotesFeedback(null);
      const result = await courseNoteApi.viewNote(noteId);
      if (result?.message) {
        setNotesFeedback({ type: 'info', message: result.message });
        setTimeout(() => setNotesFeedback(null), 5000);
      }
    } catch (err) {
      setNotesFeedback({ type: 'error', message: err.message || 'Unable to preview this PDF.' });
      setTimeout(() => setNotesFeedback(null), 5000);
    } finally {
      setActivePdfAction(null);
    }
  };

  const handleDownloadNote = async (noteId, fileName) => {
    if (activePdfAction) return;
    setActivePdfAction({ noteId, action: 'download' });
    try {
      setNotesFeedback(null);
      const result = await courseNoteApi.downloadNote(noteId, fileName);
      if (result?.message) {
        setNotesFeedback({ type: 'success', message: result.message });
        setTimeout(() => setNotesFeedback(null), 6000);
      }
    } catch (err) {
      setNotesFeedback({ type: 'error', message: err.message || 'Unable to download this PDF.' });
      setTimeout(() => setNotesFeedback(null), 5000);
    } finally {
      setActivePdfAction(null);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  

  const getBreadcrumbTitle = () => {
    switch (activeTab) {
      case 'attendance':
        return 'Student Attendance';
      case 'academic':
        return 'Academic Performance';
      case 'recommendations':
        return 'AI Recommendations';
      case 'profile':
      case 'edit-profile':
        return 'Student Profile';
      default:
        return 'Student Dashboard';
    }
  };

  const riskInfo = getRiskDetails();
  const RiskIcon = riskInfo.icon;
  const studentInitials = `${studentProfile?.firstName?.[0] || studentProfile?.fullName?.[0] || 'S'}${studentProfile?.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div className="min-h-screen bg-[#F7F5EF] dark:bg-[#131615] text-[#252525] dark:text-[#EBE8E1] font-sans flex flex-col relative transition-colors duration-200">
      {/* Top Header Navbar */}
      <Navbar
        backendConnected={!loading}
        breadcrumb={getBreadcrumbTitle()}
        category="Student Portal"
        showBreadcrumb={false}
        showStatus={false}
      />

      {/* Main Container with generous bottom padding for bottom navigation */}
      <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto space-y-6 pb-28 sm:pb-32">
        {/* Student Welcome Header Card */}
        <div className="relative overflow-hidden rounded-2xl bg-[#174A3A] dark:bg-[#1E5846] border border-[#1E5846] p-6 sm:p-7 text-white shadow-xs">
          <div className="relative z-10 flex items-center gap-4 sm:gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#2F6B57] border border-[#235847] flex items-center justify-center text-xl sm:text-2xl font-black shrink-0 shadow-xs">
              {studentInitials}
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white truncate">
                Welcome, {studentProfile?.fullName || user?.fullName || 'Student'}
              </h1>
              <p className="text-xs sm:text-sm text-[#D1DFD8] mt-1">
                <span className="font-semibold text-white">Class:</span> {studentProfile?.courseName || 'Degree Program'}
                <span className="mx-1.5">•</span>
                <span className="font-semibold text-white">Division:</span> {studentProfile?.divisionName || 'A'}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#D1DFD8]">
                <span>Roll No: <strong className="text-white font-mono">{studentProfile?.rollNumber || 'N/A'}</strong></span>
                <span>Department: <strong className="text-white">{studentProfile?.departmentName || studentProfile?.departmentCode || 'N/A'}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Loading / Error States */}
        {loading && (
          <LoadingSpinner size="lg" message="Loading student academic telemetry and ML risk insights..." />
        )}

        {error && (
          <div className="p-4 rounded-xl bg-[#FAF0F0] dark:bg-[#381E1E] border border-[#EABBBB] dark:border-[#6B2F2F] text-[#B84A4A] dark:text-[#FFA3A3] text-xs font-medium">
            {error}
          </div>
        )}

        {!loading && (
          <>
            {/* ========================================================
                1. STUDENT DASHBOARD (MAIN SCREEN)
                ======================================================== */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* ML DROPOUT RISK ADVISORY CARD */}
                <div className={`rounded-2xl ${riskInfo.bg} ${riskInfo.border} border p-6 sm:p-7 shadow-xs relative overflow-hidden transition-all duration-200`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                    <div className="flex items-start space-x-4">
                      <div className="w-14 h-14 rounded-2xl bg-white dark:bg-[#1C201E] shadow-2xs border border-[#E5E1D8] dark:border-[#2C3330] flex items-center justify-center shrink-0">
                        <RiskIcon className={`w-8 h-8 ${riskInfo.iconColor}`} />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2.5">
                          <span className={`text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full border ${riskInfo.badgeBg}`}>
                            {riskInfo.level}
                          </span>
                          <span className="text-xs text-[#73716B] dark:text-[#9DA39F] font-medium">
                            KNN ML Predictive Inference
                          </span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black text-[#252525] dark:text-white mt-1.5">
                          {riskInfo.title}
                        </h2>
                        <p className="text-xs text-[#73716B] dark:text-[#9DA39F] mt-1 max-w-xl leading-relaxed">
                          {riskInfo.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Probability KPI */}
                    <div className="flex flex-col items-start md:items-end justify-center bg-white dark:bg-[#1C201E] px-6 py-4 rounded-2xl border border-[#E5E1D8] dark:border-[#2C3330] shadow-2xs self-start md:self-center shrink-0">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">
                        Dropout Probability
                      </div>
                      <div className={`text-3xl font-black tracking-tight ${riskInfo.color}`}>
                        {riskInfo.probability}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Academic KPI Summary Card */}
                <AcademicOverviewCard progress={academicProgress} />

                {/* Academic Progression Bar Graph */}
                <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-6 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330] gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#252525] dark:text-white">
                        Academic Progression Trends (SGPA / CGPA History)
                      </h3>
                      <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                        Examination grade trajectories across enrolled university terms
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] bg-[#EBF2EE] dark:bg-[#1A3326] border border-[#D5E3DB] dark:border-[#2C5943] px-3 py-1 rounded-full self-start sm:self-center">
                      Cumulative GPA: {academicProgress?.currentCgpa || studentDashboard?.currentCgpa || 'N/A'}
                    </span>
                  </div>
                  <AcademicProgressionBarChart semesterResults={semesterResults} />
                </div>

                {/* Quick Shortcuts: Attendance & Evaluations Highlights */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Attendance Highlight */}
                  <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-5 space-y-3 shadow-xs">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#252525] dark:text-white">Recent Attendance Logs</h3>
                      <button
                        onClick={() => setActiveTab('attendance')}
                        className="text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] hover:underline cursor-pointer"
                      >
                        View Full Attendance ({attendanceRecords.length})
                      </button>
                    </div>
                    <AttendanceTable attendanceRecords={attendanceRecords.slice(0, 3)} isStaff={false} />
                  </div>

                  {/* Assessments Highlight */}
                  <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-5 space-y-3 shadow-xs">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#252525] dark:text-white">Recent Continuous Assessments</h3>
                      <button
                        onClick={() => setActiveTab('academic')}
                        className="text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] hover:underline cursor-pointer"
                      >
                        View All Evaluations ({assessments.length})
                      </button>
                    </div>
                    <AssessmentTable assessments={assessments.slice(0, 3)} isStaff={false} />
                  </div>
                </div>

                {/* Recommendations Callout Banner */}
                <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div className="p-2 rounded-xl bg-[#FDF6F3] dark:bg-[#38221B] text-[#D97757]">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-[#252525] dark:text-white">Recommended Academic Actions</h4>
                        <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F]">
                          {recommendations.length === 0
                            ? 'No Recommendations'
                            : `${recommendations.length} ${recommendations.length === 1 ? 'Recommendation' : 'Recommendations'}`}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab('recommendations')}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#D97757] hover:bg-[#C46040] text-white text-xs font-semibold shadow-xs cursor-pointer"
                    >
                      <span>View Recommendations</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* ========================================================
                    INTEGRATED COURSE NOTES SECTION (Directly in Dashboard)
                    ======================================================== */}
                <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-6 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330] gap-3">
                    <div className="flex items-center space-x-2.5">
                      <div className="p-2 rounded-xl bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4]">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#252525] dark:text-white">
                          Course Notes & Lecture Materials
                        </h3>
                        <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                          Official lecture handouts and PDFs published by your faculty
                        </p>
                      </div>
                    </div>

                  </div>

                  {notesFeedback && (
                    <div
                      className={`p-3 rounded-xl text-xs flex items-start space-x-2 ${
                        notesFeedback.type === 'success'
                          ? 'bg-[#F0F5F2] dark:bg-[#1A3326] border border-[#C2D9CD] text-[#3F7D5A] dark:text-[#74D5A4]'
                          : notesFeedback.type === 'info'
                          ? 'bg-[#F5F2EC] dark:bg-[#232926] border border-[#E5E1D8] text-[#174A3A] dark:text-[#74D5A4]'
                          : 'bg-[#FAF0F0] dark:bg-[#381E1E] border border-[#EABBBB] text-[#B84A4A] dark:text-[#FFA3A3]'
                      }`}
                    >
                      <span className="min-w-0">{notesFeedback.message}</span>
                    </div>
                  )}

                  {loadingNotes ? (
                    <div className="p-8 flex justify-center items-center">
                      <LoadingSpinner message="Loading course study materials..." />
                    </div>
                  ) : notes.length === 0 ? (
                    <div className="p-8 text-center text-xs text-[#73716B] dark:text-[#9DA39F] space-y-2">
                      <FileText className="w-8 h-8 mx-auto text-[#73716B] opacity-40" />
                      <p>No course notes available</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330] min-w-0">
                      {notes.slice(0, 5).map((note) => (
                        <div key={note.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
                          <div className="flex items-start space-x-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] flex items-center justify-center shrink-0">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-[#252525] dark:text-white break-words">
                                {note.title}
                              </h4>
                              {note.description && (
                                <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] line-clamp-1 break-words">
                                  {note.description}
                                </p>
                              )}
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-[#73716B] dark:text-[#9DA39F] font-mono mt-0.5">
                                <span className="font-bold text-[#174A3A] dark:text-[#74D5A4] whitespace-nowrap">{note.subjectCode || 'SUB'}</span>
                                <span className="min-w-0 break-anywhere">{note.fileName}</span>
                                <span className="whitespace-nowrap">{formatFileSize(note.fileSize)}</span>
                                <span className="break-words">By: {note.facultyName}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-nowrap items-center gap-2 self-stretch sm:self-center">
                            <button
                              type="button"
                              onClick={() => handleViewNote(note.id)}
                              disabled={activePdfAction !== null}
                              className="flex-1 sm:flex-none inline-flex items-center justify-center space-x-1 px-3 py-2 sm:py-1.5 rounded-lg border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] hover:bg-[#EBF2EE] dark:hover:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[36px] disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {activePdfAction?.noteId === note.id && activePdfAction.action === 'view' ? (
                                <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
                              ) : (
                                <Eye className="w-3.5 h-3.5 shrink-0" />
                              )}
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadNote(note.id, note.fileName)}
                              disabled={activePdfAction !== null}
                              className="flex-1 sm:flex-none inline-flex items-center justify-center space-x-1 px-3 py-2 sm:py-1.5 rounded-lg bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[36px] disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {activePdfAction?.noteId === note.id && activePdfAction.action === 'download' ? (
                                <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
                              ) : (
                                <Download className="w-3.5 h-3.5 shrink-0" />
                              )}
                              <span>{activePdfAction?.noteId === note.id && activePdfAction.action === 'download' ? 'Saving...' : 'Download'}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* ========================================================
                    INTEGRATED COURSE SYLLABUS SECTION (Directly in Dashboard)
                    ======================================================== */}
                <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
                    <div className="flex items-center space-x-2.5">
                      <div className="p-2 rounded-xl bg-[#EBF2EE] dark:bg-[#1A3326] text-[#174A3A] dark:text-[#74D5A4]">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#252525] dark:text-white">
                          Enrolled Program Curriculum & Syllabus
                        </h3>
                        <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                          Unit-wise course syllabus and credits for {studentProfile?.courseName || 'Your Degree'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <CurriculumViewer
                    courseId={studentProfile?.courseId}
                    courseName={studentProfile?.courseName || 'Degree Program'}
                    departmentCode={studentProfile?.departmentCode || 'DEPT'}
                    currentSemesterNumber={studentProfile?.semesterNumber || 1}
                    currentSemesterId={studentProfile?.currentSemesterId}
                  />
                </div>
              </div>
            )}

            {/* ========================================================
                2. STUDENT ATTENDANCE TAB
                ======================================================== */}
            {activeTab === 'attendance' && (
              <div className="space-y-6">
                <StudentAttendanceViewer studentId={studentProfile?.id} />
              </div>
            )}

            {/* ========================================================
                3. ACADEMIC PERFORMANCE TAB (NO GRAPHS PER SPECIFICATION)
                ======================================================== */}
            {activeTab === 'academic' && (
              <div className="space-y-6">
                {/* Academic Sub-Nav */}
                <div className="flex flex-wrap items-center gap-2 border-b border-[#E5E1D8] dark:border-[#2C3330] pb-3">
                  <button
                    onClick={() => setAcademicSubTab('assessments')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      academicSubTab === 'assessments'
                        ? 'bg-[#174A3A] text-white shadow-xs'
                        : 'bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B] dark:text-[#9DA39F]'
                    }`}
                  >
                    Continuous Assessments ({assessments.length})
                  </button>

                  <button
                    onClick={() => setAcademicSubTab('semesters')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      academicSubTab === 'semesters'
                        ? 'bg-[#174A3A] text-white shadow-xs'
                        : 'bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B] dark:text-[#9DA39F]'
                    }`}
                  >
                    Semester Results ({semesterResults.length})
                  </button>

                  <button
                    onClick={() => setAcademicSubTab('backlogs')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      academicSubTab === 'backlogs'
                        ? 'bg-[#174A3A] text-white shadow-xs'
                        : 'bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B] dark:text-[#9DA39F]'
                    }`}
                  >
                    Backlog Registry ({backlogs.length})
                  </button>
                </div>

                {/* Continuous Assessments */}
                {academicSubTab === 'assessments' && (
                  <div className="space-y-4">
                    <div>
                      <h2 className="text-base font-bold text-[#252525] dark:text-white">Continuous Assessments & Unit Tests</h2>
                    </div>
                    <AssessmentTable
                      assessments={assessments}
                      isStaff={false}
                    />
                  </div>
                )}

                {/* Semester Progression (Cards & Tables) */}
                {academicSubTab === 'semesters' && (
                  <div className="space-y-6">
                    {/* Compact Term Progression Score Summary Cards (No Graphs) */}
                    <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-6 shadow-xs space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330] gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-[#252525] dark:text-white">
                            SGPA & CGPA Grade Progression Summary
                          </h3>
                          <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                            Term-wise academic performance metrics and examination trajectories
                          </p>
                        </div>
                        <span className="text-xs font-bold text-[#174A3A] dark:text-[#74D5A4] bg-[#EBF2EE] dark:bg-[#1A3326] border border-[#D5E3DB] dark:border-[#2C5943] px-3 py-1 rounded-full self-start sm:self-center">
                          Cumulative GPA: {academicProgress?.currentCgpa || studentDashboard?.currentCgpa || 'N/A'}
                        </span>
                      </div>

                      {/* Term-wise readable metric cards */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {semesterResults && semesterResults.length > 0 ? (
                          semesterResults.map((sr) => (
                            <div
                              key={sr.id}
                              className="p-4 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] space-y-1.5"
                            >
                              <div className="flex items-center justify-between text-xs font-bold text-[#73716B] dark:text-[#9DA39F] uppercase">
                                <span>Sem {sr.semesterNumber}</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                                  sr.sgpa >= 8.5 ? 'bg-[#EBF2EE] text-[#174A3A]' : sr.sgpa >= 7.0 ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'
                                }`}>
                                  {sr.status || 'PASSED'}
                                </span>
                              </div>
                              <div className="text-2xl font-black text-[#252525] dark:text-white">
                                {sr.sgpa != null ? Number(sr.sgpa).toFixed(2) : '—'}
                              </div>
                              <div className="text-[10px] text-[#73716B] dark:text-[#9DA39F] flex items-center justify-between">
                                <span>SGPA</span>
                                <span>Credits: {sr.creditsEarned || '—'}</span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="col-span-full p-6 text-center text-xs text-[#73716B] dark:text-[#9DA39F]">
                            No historical semester exam records registered yet.
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-[#252525] dark:text-white">Term-Wise University Results</h3>
                      <SemesterPerformanceTable semesterResults={semesterResults} />
                    </div>
                  </div>
                )}

                {/* Backlog Registry */}
                {academicSubTab === 'backlogs' && (
                  <div className="space-y-3">
                    <div>
                      <h2 className="text-base font-bold text-[#252525] dark:text-white">Backlog Registry & Clearance Status</h2>
                    </div>
                    <BacklogHistoryTable
                      backlogs={backlogs}
                      isStaff={false}
                    />
                  </div>
                )}
              </div>
            )}

            {/* ========================================================
                4. RECOMMENDATIONS TAB
                ======================================================== */}
            {activeTab === 'recommendations' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-5 flex items-center justify-between shadow-xs">
                  <div>
                    <h2 className="text-base font-bold text-[#252525] dark:text-white flex items-center space-x-2">
                      <Sparkles className="w-5 h-5 text-[#174A3A] dark:text-[#74D5A4]" />
                      <span>AI Mentoring & Academic Recommendations</span>
                    </h2>
                  </div>
                  <button
                    onClick={loadAllStudentData}
                    className="p-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-white dark:bg-[#1C201E] text-[#73716B] dark:text-[#9DA39F] hover:bg-[#FAF9F5] dark:hover:bg-[#232926] cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                <RecommendationList
                  recommendations={recommendations}
                  onStatusUpdated={() => loadAllStudentData()}
                />

                {interventions && interventions.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-[#252525] dark:text-white">Assigned Faculty Mentoring Interventions</h3>
                    <InterventionTable interventions={interventions} />
                  </div>
                )}
              </div>
            )}

            {/* ========================================================
                5. STUDENT PROFILE TAB
                ======================================================== */}
            {activeTab === 'profile' && studentProfile && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-[#174A3A] dark:bg-[#204E3E] text-white flex flex-col items-center justify-center shrink-0 shadow-xs">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#C2D9CD]">Sem</span>
                      <span className="text-xl font-black leading-none">S{studentProfile.semesterNumber || 1}</span>
                    </div>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">
                        Academic Identification
                      </div>
                      <div className="text-sm font-black text-[#252525] dark:text-white uppercase tracking-wide mt-0.5">
                        {studentProfile.departmentCode || 'DEPT'}
                      </div>
                      <div className="text-xs font-mono font-medium text-[#D97757]">
                        {studentProfile.enrollmentNumber}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => setActiveTab('edit-profile')}
                      className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-semibold shadow-xs cursor-pointer min-h-[40px]"
                    >
                      <span>Update Profile</span>
                    </button>
                  </div>
                </div>

                <StudentProfileCard
                  student={studentProfile}
                  showHeader={false}
                  showSocioeconomic={false}
                  showIdentification={false}
                />
              </div>
            )}

            {/* Self-Service Profile Update Sub-View */}
            {activeTab === 'edit-profile' && studentProfile && (
              <div className="space-y-4">
                <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-5 flex items-center justify-between shadow-xs">
                  <div>
                    <h3 className="font-bold text-[#252525] dark:text-white text-base">Update Profile</h3>
                    <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                      Update your personal, family, socioeconomic, and prior academic details.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('profile')}
                    className="px-3.5 py-1.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B] dark:text-[#9DA39F] text-xs font-bold hover:bg-[#FAF9F5] dark:hover:bg-[#232926] cursor-pointer"
                  >
                    Cancel & Return
                  </button>
                </div>

                <StudentForm
                  initialData={studentProfile}
                  mode="self"
                  onSuccess={() => {
                    setTimeout(() => {
                      loadAllStudentData();
                      setActiveTab('profile');
                    }, 1200);
                  }}
                  onCancel={() => setActiveTab('profile')}
                />
              </div>
            )}
          </>
        )}
      </main>

      {/* Fixed Five-Item Bottom Navigation Bar */}
      <StudentBottomNav
        activeTab={activeTab === 'edit-profile' ? 'profile' : activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
      />
    </div>
  );
}
