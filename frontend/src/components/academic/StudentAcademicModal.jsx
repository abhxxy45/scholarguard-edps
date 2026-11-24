import React, { useState, useEffect } from 'react';
import academicPerformanceApi from '../../api/academicPerformanceApi';
import predictionApi from '../../api/predictionApi';
import AcademicOverviewCard from './AcademicOverviewCard';
import AttendanceTable from './AttendanceTable';
import AssessmentTable from './AssessmentTable';
import SemesterPerformanceTable from './SemesterPerformanceTable';
import BacklogHistoryTable from './BacklogHistoryTable';
import AcademicDataEntryModal from './AcademicDataEntryModal';
import CurriculumViewer from './CurriculumViewer';
import PredictionCard from '../prediction/PredictionCard';
import PredictionHistoryModal from '../prediction/PredictionHistoryModal';
import {
  X,
  Loader2,
  Calendar,
  FileCheck,
  Award,
  AlertCircle,
  PlusCircle,
  TrendingUp,
  RotateCcw,
  BookOpen
} from 'lucide-react';

export default function StudentAcademicModal({
  student,
  isOpen,
  onClose,
  canEdit = true
}) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'assessments' | 'attendance' | 'semesters' | 'backlogs'
  const [academicProgress, setAcademicProgress] = useState(null);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [semesterResults, setSemesterResults] = useState([]);
  const [backlogs, setBacklogs] = useState([]);
  const [latestPrediction, setLatestPrediction] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Modals
  const [dataEntryOpen, setDataEntryOpen] = useState(false);
  const [dataEntryInitialType, setDataEntryInitialType] = useState('assessment');
  const [historyModalOpen, setHistoryModalOpen] = useState(false);

  useEffect(() => {
    if (isOpen && student?.id) {
      loadStudentAcademicData();
    } else {
      resetState();
    }
  }, [isOpen, student?.id]);

  const resetState = () => {
    setAcademicProgress(null);
    setAttendanceRecords([]);
    setAssessments([]);
    setSemesterResults([]);
    setBacklogs([]);
    setLatestPrediction(null);
    setError('');
    setActiveTab('overview');
  };

  const loadStudentAcademicData = async () => {
    if (!student?.id) return;
    try {
      setLoading(true);
      setError('');

      // Fetch in parallel
      const [prog, att, asmt, sems, bklg, pred] = await Promise.allSettled([
        academicPerformanceApi.getProgressByStudent(student.id),
        academicPerformanceApi.getAttendanceByStudent(student.id),
        academicPerformanceApi.getAssessmentsByStudent(student.id),
        academicPerformanceApi.getSemesterResultsByStudent(student.id),
        academicPerformanceApi.getBacklogsByStudent(student.id),
        predictionApi.getLatestPrediction(student.id)
      ]);

      if (prog.status === 'fulfilled') setAcademicProgress(prog.value);
      if (att.status === 'fulfilled') setAttendanceRecords(att.value || []);
      if (asmt.status === 'fulfilled') setAssessments(asmt.value || []);
      if (sems.status === 'fulfilled') setSemesterResults(sems.value || []);
      if (bklg.status === 'fulfilled') setBacklogs(bklg.value || []);
      if (pred.status === 'fulfilled') setLatestPrediction(pred.value || null);

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load student academic records');
    } finally {
      setLoading(false);
    }
  };

  const handlePredictionRun = (newPrediction) => {
    setLatestPrediction(newPrediction);
    // Reload academic progress as well in case factors changed
    academicPerformanceApi.getProgressByStudent(student.id)
      .then(setAcademicProgress)
      .catch(console.warn);
  };

  const handleDataEntrySuccess = () => {
    loadStudentAcademicData();
  };

  if (!isOpen || !student) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      <div className="bg-[#F7F5EF] text-[#252525] w-full max-w-6xl rounded-2xl shadow-2xl border border-[#E5E1D8] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-[#174A3A] px-6 py-4 border-b border-[#1E5846] flex items-center justify-between sticky top-0 z-20 text-white">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#10352A] border border-[#2F6B57]/50 flex items-center justify-center text-white font-bold text-sm shadow-sm">
              {student.fullName?.[0] || 'S'}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-white text-base sm:text-lg">
                  {student.fullName}
                </h3>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#10352A] text-[#FAF9F5] font-semibold border border-[#2F6B57]/50">
                  {student.enrollmentNumber || 'No ID'}
                </span>
              </div>
              <p className="text-xs text-[#FAF9F5]/80">
                Roll: {student.rollNumber || 'N/A'} • {student.departmentCode || 'Dept'} • Sem {student.semesterNumber || student.semester || 'N/A'} • Div {student.divisionName || 'A'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={loadStudentAcademicData}
              className="p-2 rounded-xl border border-[#2F6B57] bg-[#10352A] text-white hover:bg-[#1E5846] transition-colors"
              title="Refresh Academic Data"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#10352A] hover:bg-[#1E5846] flex items-center justify-center text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="bg-[#FAF9F5] px-6 py-2.5 border-b border-[#E5E1D8] flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Navigation Tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto py-1">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center space-x-1.5 ${
                activeTab === 'overview'
                  ? 'bg-[#174A3A] text-white shadow-xs'
                  : 'text-[#73716B] hover:bg-white hover:text-[#252525]'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Overview & ML Risk</span>
            </button>
            <button
              onClick={() => setActiveTab('assessments')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center space-x-1.5 ${
                activeTab === 'assessments'
                  ? 'bg-[#174A3A] text-white shadow-xs'
                  : 'text-[#73716B] hover:bg-white hover:text-[#252525]'
              }`}
            >
              <FileCheck className="w-3.5 h-3.5" />
              <span>Assessments ({assessments.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('attendance')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center space-x-1.5 ${
                activeTab === 'attendance'
                  ? 'bg-[#174A3A] text-white shadow-xs'
                  : 'text-[#73716B] hover:bg-white hover:text-[#252525]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Attendance ({attendanceRecords.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('semesters')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center space-x-1.5 ${
                activeTab === 'semesters'
                  ? 'bg-[#174A3A] text-white shadow-xs'
                  : 'text-[#73716B] hover:bg-white hover:text-[#252525]'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>Semester GPA ({semesterResults.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('backlogs')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center space-x-1.5 ${
                activeTab === 'backlogs'
                  ? 'bg-[#174A3A] text-white shadow-xs'
                  : 'text-[#73716B] hover:bg-white hover:text-[#252525]'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Backlogs ({backlogs.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('curriculum')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center space-x-1.5 ${
                activeTab === 'curriculum'
                  ? 'bg-[#174A3A] text-white shadow-xs'
                  : 'text-[#73716B] hover:bg-white hover:text-[#252525]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Curriculum</span>
            </button>
          </div>

          {/* Action Buttons for Faculty/Admin */}
          {canEdit && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  setDataEntryInitialType('assessment');
                  setDataEntryOpen(true);
                }}
                className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-[#D97757] hover:bg-[#C86646] text-white rounded-lg text-xs font-bold shadow-xs transition-all"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Record Academic Data</span>
              </button>
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 bg-[#F7F5EF]">
          {loading && !academicProgress ? (
            <div className="py-24 flex flex-col items-center justify-center space-y-3 text-[#73716B]">
              <Loader2 className="w-8 h-8 animate-spin text-[#174A3A]" />
              <p className="text-sm font-medium">Retrieving academic and prediction telemetry from database...</p>
            </div>
          ) : error ? (
            <div className="p-6 text-center text-[#B84A4A] bg-[#FAF0F0] rounded-xl border border-[#F0D5D5]">
              {error}
            </div>
          ) : (
            <>
              {/* TAB 1: Overview & ML Prediction Scorecard */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* ML Prediction Scorecard */}
                  <PredictionCard
                    studentId={student.id}
                    initialPrediction={latestPrediction}
                    canRunPrediction={canEdit}
                    onPredictionRun={handlePredictionRun}
                    onViewHistory={() => setHistoryModalOpen(true)}
                  />

                  {/* Academic Progress Summary */}
                  {academicProgress && (
                    <AcademicOverviewCard progress={academicProgress} />
                  )}

                  {/* Quick Preview of Assessments & Backlogs */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white p-5 rounded-xl border border-[#E5E1D8] shadow-sm">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-bold text-sm text-[#252525] flex items-center space-x-1.5">
                          <FileCheck className="w-4 h-4 text-[#174A3A]" />
                          <span>Recent Internal Assessments</span>
                        </h4>
                        <button
                          onClick={() => setActiveTab('assessments')}
                          className="text-xs font-bold text-[#174A3A] hover:underline"
                        >
                          View All ({assessments.length})
                        </button>
                      </div>
                      <AssessmentTable assessments={assessments.slice(0, 5)} showFilters={false} />
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-[#E5E1D8] shadow-sm">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-bold text-sm text-[#252525] flex items-center space-x-1.5">
                          <AlertCircle className="w-4 h-4 text-[#B84A4A]" />
                          <span>Backlog Status</span>
                        </h4>
                        <button
                          onClick={() => setActiveTab('backlogs')}
                          className="text-xs font-bold text-[#174A3A] hover:underline"
                        >
                          View Details ({backlogs.length})
                        </button>
                      </div>
                      <BacklogHistoryTable backlogs={backlogs} />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Assessments & Assignments */}
              {activeTab === 'assessments' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-[#252525] text-sm">Internal Tests, Unit Tests & Assignments</h4>
                      <p className="text-xs text-[#73716B]">Track assignment submissions, test percentages, and evaluation remarks</p>
                    </div>
                    {canEdit && (
                      <button
                        onClick={() => {
                          setDataEntryInitialType('assessment');
                          setDataEntryOpen(true);
                        }}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] text-white rounded-lg text-xs font-semibold shadow-xs"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Add Assessment</span>
                      </button>
                    )}
                  </div>
                  <AssessmentTable assessments={assessments} showFilters={true} />
                </div>
              )}

              {/* TAB 3: Attendance Tracking */}
              {activeTab === 'attendance' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-[#252525] text-sm">Subject Attendance Ledger</h4>
                      <p className="text-xs text-[#73716B]">Monitor lecture attendance thresholds and low attendance warnings</p>
                    </div>
                    {canEdit && (
                      <button
                        onClick={() => {
                          setDataEntryInitialType('attendance');
                          setDataEntryOpen(true);
                        }}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] text-white rounded-lg text-xs font-semibold shadow-xs"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Add Attendance</span>
                      </button>
                    )}
                  </div>
                  <AttendanceTable attendanceRecords={attendanceRecords} />
                </div>
              )}

              {/* TAB 4: Semester Performance */}
              {activeTab === 'semesters' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-[#252525] text-sm">Semester-by-Semester SGPA & CGPA</h4>
                      <p className="text-xs text-[#73716B]">Historical grade point averages and credit progression</p>
                    </div>
                    {canEdit && (
                      <button
                        onClick={() => {
                          setDataEntryInitialType('semester');
                          setDataEntryOpen(true);
                        }}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] text-white rounded-lg text-xs font-semibold shadow-xs"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Add Semester GPA</span>
                      </button>
                    )}
                  </div>
                  <SemesterPerformanceTable semesterResults={semesterResults} />
                </div>
              )}

              {/* TAB 5: Backlog History */}
              {activeTab === 'backlogs' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-[#252525] text-sm">Active & Cleared Backlogs</h4>
                      <p className="text-xs text-[#73716B]">Subject backlogs, remedial exam attempts, and clearance tracking</p>
                    </div>
                    {canEdit && (
                      <button
                        onClick={() => {
                          setDataEntryInitialType('backlog');
                          setDataEntryOpen(true);
                        }}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 bg-[#174A3A] hover:bg-[#1E5846] text-white rounded-lg text-xs font-semibold shadow-xs"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Add Backlog Record</span>
                      </button>
                    )}
                  </div>
                  <BacklogHistoryTable backlogs={backlogs} />
                </div>
              )}

              {/* TAB 6: Program Curriculum */}
              {activeTab === 'curriculum' && (
                <div className="space-y-4">
                  <CurriculumViewer
                    courseId={student.courseId || academicProgress?.courseId}
                    courseName={student.courseName || academicProgress?.courseName || 'B.Sc. Degree Program'}
                    departmentCode={student.departmentCode || academicProgress?.departmentCode || 'DEPT'}
                    currentSemesterNumber={student.semesterNumber || academicProgress?.semesterNumber || 1}
                    currentSemesterId={student.currentSemesterId || academicProgress?.currentSemesterId}
                  />
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-[#FAF9F5] px-6 py-3 border-t border-[#E5E1D8] flex items-center justify-between text-xs text-[#73716B]">
          <span>Student ID: <code className="font-mono font-bold text-[#174A3A]">#{student.id}</code></span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-white border border-[#E5E1D8] hover:bg-[#FAF9F5] text-[#252525] text-xs font-bold transition-colors"
          >
            Close
          </button>
        </div>
      </div>

      {/* Sub-Modal: Academic Data Entry */}
      <AcademicDataEntryModal
        student={student}
        studentId={student?.id}
        isOpen={dataEntryOpen}
        onClose={() => setDataEntryOpen(false)}
        onSuccess={handleDataEntrySuccess}
        initialType={dataEntryInitialType}
      />

      {/* Sub-Modal: Prediction Audit History */}
      <PredictionHistoryModal
        studentId={student.id}
        isOpen={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
      />
    </div>
  );
}
