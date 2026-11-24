import React, { useState, useEffect } from 'react';
import academicPerformanceApi from '../../api/academicPerformanceApi';
import academicApi from '../../api/academicApi';
import studentApi from '../../api/studentApi';
import { X, AlertTriangle } from 'lucide-react';

export default function AcademicDataEntryModal({
  isOpen,
  onClose,
  student,
  initialStudent,
  studentId,
  onSuccess,
  defaultType = 'ATTENDANCE',
  initialType,
  initialSemesterId,
  selectedSemesterId: propSemesterId,
  initialSubjectId,
  selectedSubjectId: propSubjectId
}) {
  const resolvedType = (initialType || defaultType || 'ATTENDANCE').toUpperCase();
  const [entryType, setEntryType] = useState(
    resolvedType.includes('ASSESS') ? 'ASSESSMENT' :
    resolvedType.includes('RESULT') || resolvedType.includes('SEM') ? 'SEMESTER_RESULT' :
    resolvedType.includes('BACKLOG') ? 'BACKLOG' : 'ATTENDANCE'
  );
  const [subjects, setSubjects] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [resolvedStudent, setResolvedStudent] = useState(student || initialStudent || null);

  // Form states
  const [selectedSemesterId, setSelectedSemesterId] = useState(initialSemesterId || propSemesterId || '');
  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubjectId || propSubjectId || '');

  // Attendance Form
  const [totalLectures, setTotalLectures] = useState(40);
  const [attendedLectures, setAttendedLectures] = useState(35);
  const [recordMonth, setRecordMonth] = useState('September 2026');

  // Assessment Form
  const [assessmentType, setAssessmentType] = useState('INTERNAL_EXAM');
  const [assessmentName, setAssessmentName] = useState('');
  const [maxMarks, setMaxMarks] = useState(20);
  const [obtainedMarks, setObtainedMarks] = useState(16);
  const [submissionStatus, setSubmissionStatus] = useState('SUBMITTED');
  const [submissionDate, setSubmissionDate] = useState('');
  const [remarks, setRemarks] = useState('');

  // Semester Result Form
  const [sgpa, setSgpa] = useState('8.00');
  const [cgpa, setCgpa] = useState('8.00');
  const [totalCreditsEarned, setTotalCreditsEarned] = useState(24);
  const [backlogsCount, setBacklogsCount] = useState(0);
  const [resultStatus, setResultStatus] = useState('PASS');

  // Backlog Form
  const [backlogStatus, setBacklogStatus] = useState('PENDING');
  const [examSession, setExamSession] = useState('Winter 2026');
  const [attemptsCount, setAttemptsCount] = useState(1);

  // Sync student prop
  useEffect(() => {
    const s = student || initialStudent;
    if (s) {
      setResolvedStudent(s);
    } else if (studentId && isOpen) {
      studentApi.getStudentById(studentId)
        .then((res) => {
          setResolvedStudent(res?.data || res || null);
        })
        .catch((e) => console.warn('Could not fetch student by id:', e));
    }
  }, [student, initialStudent, studentId, isOpen]);

  // Sync entry type
  useEffect(() => {
    if (isOpen) {
      const t = (initialType || defaultType || 'ATTENDANCE').toUpperCase();
      setEntryType(
        t.includes('ASSESS') ? 'ASSESSMENT' :
        t.includes('RESULT') || t.includes('SEM') ? 'SEMESTER_RESULT' :
        t.includes('BACKLOG') ? 'BACKLOG' : 'ATTENDANCE'
      );
    }
  }, [isOpen, initialType, defaultType]);

  useEffect(() => {
    if (isOpen) {
      loadInitialData();
    }
  }, [isOpen, student, initialStudent, resolvedStudent?.id]);

  const loadInitialData = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const activeStudent = resolvedStudent || student || initialStudent;
      let sems = [];

      if (activeStudent?.courseId) {
        try {
          sems = await academicApi.getSemestersByCourse(activeStudent.courseId);
        } catch (e) {
          console.warn('Could not load course semesters:', e);
        }
      }

      // Universal Fallback: If no course-specific semesters, load all institutional semesters
      if (!sems || sems.length === 0) {
        try {
          sems = await academicApi.getAllSemesters();
        } catch (e) {
          console.warn('Could not load all semesters:', e);
        }
      }

      const semList = Array.isArray(sems) ? sems : [];
      setSemesters(semList);

      if (semList.length > 0) {
        const preferredSemId = initialSemesterId || propSemesterId || activeStudent?.currentSemesterId || semList[0].id;
        setSelectedSemesterId(preferredSemId);
        await loadSubjectsForSemester(preferredSemId);
      } else {
        const allSubs = await academicPerformanceApi.getAllSubjects();
        const subList = Array.isArray(allSubs) ? allSubs : [];
        setSubjects(subList);
        if (subList.length > 0) {
          setSelectedSubjectId(initialSubjectId || propSubjectId || subList[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load modal reference data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadSubjectsForSemester = async (semId) => {
    if (!semId) return;
    try {
      const subs = await academicPerformanceApi.getSubjectsBySemester(semId);
      const subList = Array.isArray(subs) ? subs : [];
      setSubjects(subList);
      if (subList.length > 0) {
        const preferredSubId = initialSubjectId || propSubjectId || subList[0].id;
        setSelectedSubjectId(preferredSubId);
      } else {
        setSelectedSubjectId('');
      }
    } catch (err) {
      console.error('Failed to load subjects:', err);
    }
  };

  const handleSemesterChange = (e) => {
    const semId = e.target.value;
    setSelectedSemesterId(semId);
    if (semId) {
      loadSubjectsForSemester(semId);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    try {
      const targetStudent = resolvedStudent || student || initialStudent;
      const rawStudentId = targetStudent?.id || studentId;
      const activeStudentId = rawStudentId ? Number(rawStudentId) : null;
      if (!activeStudentId || isNaN(activeStudentId)) {
        throw new Error('No target student selected.');
      }

      if (entryType === 'ATTENDANCE') {
        if (!selectedSubjectId || !selectedSemesterId) {
          throw new Error('Please select both Subject and Semester.');
        }
        await academicPerformanceApi.recordAttendance({
          studentId: activeStudentId,
          subjectId: Number(selectedSubjectId),
          semesterId: Number(selectedSemesterId),
          totalLectures: Number(totalLectures),
          attendedLectures: Number(attendedLectures),
          recordMonth,
        });
      } else if (entryType === 'ASSESSMENT') {
        if (!selectedSubjectId || !selectedSemesterId) {
          throw new Error('Please select both Subject and Semester.');
        }
        await academicPerformanceApi.recordAssessment({
          studentId: activeStudentId,
          subjectId: Number(selectedSubjectId),
          semesterId: Number(selectedSemesterId),
          assessmentType,
          assessmentName: (assessmentName && assessmentName.trim()) ? assessmentName.trim() : `${assessmentType} Record`,
          maxMarks: Number(maxMarks),
          obtainedMarks: Number(obtainedMarks),
          submissionStatus,
          submissionDate: submissionDate && submissionDate.trim() !== '' ? submissionDate : null,
          remarks: remarks && remarks.trim() !== '' ? remarks.trim() : null,
        });
      } else if (entryType === 'SEMESTER_RESULT') {
        if (!selectedSemesterId) {
          throw new Error('Please select Semester.');
        }
        await academicPerformanceApi.recordSemesterResult({
          studentId: activeStudentId,
          semesterId: Number(selectedSemesterId),
          sgpa: Number(sgpa),
          cgpa: Number(cgpa),
          totalCreditsEarned: Number(totalCreditsEarned),
          backlogsCount: Number(backlogsCount),
          resultStatus,
        });
      } else if (entryType === 'BACKLOG') {
        if (!selectedSubjectId || !selectedSemesterId) {
          throw new Error('Please select both Subject and Semester.');
        }
        await academicPerformanceApi.recordBacklog({
          studentId: activeStudentId,
          subjectId: Number(selectedSubjectId),
          semesterId: Number(selectedSemesterId),
          backlogStatus,
          examSession,
          attemptsCount: Number(attemptsCount),
          remarks: remarks && remarks.trim() !== '' ? remarks.trim() : null,
        });
      }

      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error('Data entry failed:', err);
      const validationDetails = err.response?.data?.validationErrors?.join(', ');
      const msg = validationDetails
        ? `${err.response?.data?.message || 'Validation failed'}: ${validationDetails}`
        : (err.response?.data?.message || err.message || 'Operation failed.');
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white dark:bg-[#1C201E] rounded-2xl shadow-xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-[#E5E1D8] dark:border-[#2C3330] animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="bg-[#174A3A] px-5 sm:px-6 py-4 text-white flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-bold text-lg text-white">Record Academic Performance</h3>
            <p className="text-xs text-[#FAF9F5]/80">
              Student: <strong className="text-white">
                {(resolvedStudent || student || initialStudent)?.fullName ||
                  `${(resolvedStudent || student || initialStudent)?.firstName || ''} ${(resolvedStudent || student || initialStudent)?.lastName || ''}`.trim() ||
                  (resolvedStudent || student || initialStudent)?.username ||
                  ((resolvedStudent || student || initialStudent)?.id ? `Student #${(resolvedStudent || student || initialStudent).id}` : 'Selected Student')}
              </strong> {((resolvedStudent || student || initialStudent)?.enrollmentNumber || (resolvedStudent || student || initialStudent)?.rollNumber) ? `(${(resolvedStudent || student || initialStudent)?.enrollmentNumber || (resolvedStudent || student || initialStudent)?.rollNumber})` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/40"
          >
            <X className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1 text-[#252525] dark:text-[#EBE8E1]">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-[#B84A4A]/10 border border-[#B84A4A]/30 text-[#B84A4A] dark:text-[#FFA3A3] text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 stroke-[2]" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Record Category Switcher */}
          <div>
            <label className="block text-xs font-bold text-[#252525] mb-2 uppercase tracking-wider">
              Select Record Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { key: 'ATTENDANCE', label: 'Attendance' },
                { key: 'ASSESSMENT', label: 'Assessment / UT' },
                { key: 'SEMESTER_RESULT', label: 'Sem Result' },
                { key: 'BACKLOG', label: 'Backlog Entry' },
              ].map((cat) => (
                <button
                  type="button"
                  key={cat.key}
                  onClick={() => setEntryType(cat.key)}
                  className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all ${
                    entryType === cat.key
                      ? 'bg-[#174A3A] border-[#174A3A] text-white shadow-sm'
                      : 'border-[#E5E1D8] text-[#73716B] hover:bg-[#FAF9F5] hover:text-[#252525]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Common Semester & Subject Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#252525] mb-1">Academic Semester</label>
              <select
                value={selectedSemesterId}
                onChange={handleSemesterChange}
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-[#E5E1D8] bg-[#FAF9F5] text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A]"
                required
              >
                <option value="">Select Semester</option>
                {semesters.map((s) => (
                  <option key={s.id} value={s.id}>
                    Semester {s.semesterNumber} ({s.academicYear})
                  </option>
                ))}
              </select>
            </div>

            {entryType !== 'SEMESTER_RESULT' && (
              <div>
                <label className="block text-xs font-semibold text-[#252525] mb-1">Subject</label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full text-xs px-3 py-2.5 rounded-xl border border-[#E5E1D8] bg-[#FAF9F5] text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A] focus:border-[#174A3A]"
                  required
                >
                  <option value="">Select Subject</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.subjectCode} - {sub.subjectName}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* ATTENDANCE FIELDS */}
          {entryType === 'ATTENDANCE' && (
            <div className="p-4 bg-[#FAF9F5] rounded-xl space-y-3 border border-[#E5E1D8]">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1">Total Delivered Lectures</label>
                  <input
                    type="number"
                    min="1"
                    value={totalLectures}
                    onChange={(e) => setTotalLectures(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1">Attended Lectures</label>
                  <input
                    type="number"
                    min="0"
                    max={totalLectures}
                    value={attendedLectures}
                    onChange={(e) => setAttendedLectures(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#252525] mb-1">Month / Session</label>
                <input
                  type="text"
                  value={recordMonth}
                  onChange={(e) => setRecordMonth(e.target.value)}
                  placeholder="e.g. September 2026"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                  required
                />
              </div>
            </div>
          )}

          {/* ASSESSMENT FIELDS */}
          {entryType === 'ASSESSMENT' && (
            <div className="p-4 bg-[#FAF9F5] rounded-xl space-y-3 border border-[#E5E1D8]">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1">Assessment Type</label>
                  <select
                    value={assessmentType}
                    onChange={(e) => setAssessmentType(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                  >
                    <option value="INTERNAL_EXAM">Internal Exam / CIA</option>
                    <option value="UNIT_TEST">Unit Test</option>
                    <option value="PRACTICAL">Lab Practical</option>
                    <option value="ASSIGNMENT">Assignment</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1">Assessment Title</label>
                  <input
                    type="text"
                    value={assessmentName}
                    onChange={(e) => setAssessmentName(e.target.value)}
                    placeholder="e.g. Unit Test 1"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1">Max Marks</label>
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1">Marks Obtained</label>
                  <input
                    type="number"
                    min="0"
                    max={maxMarks}
                    step="0.5"
                    value={obtainedMarks}
                    onChange={(e) => setObtainedMarks(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                    required
                  />
                </div>
              </div>

              {assessmentType === 'ASSIGNMENT' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#252525] mb-1">Submission Status</label>
                    <select
                      value={submissionStatus}
                      onChange={(e) => setSubmissionStatus(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                    >
                      <option value="SUBMITTED">Submitted</option>
                      <option value="LATE">Late Submission</option>
                      <option value="PENDING">Pending</option>
                      <option value="NOT_SUBMITTED">Not Submitted</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#252525] mb-1">Submission Date</label>
                    <input
                      type="date"
                      value={submissionDate}
                      onChange={(e) => setSubmissionDate(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#252525] mb-1">Remarks (Optional)</label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Teacher remarks / feedback"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                />
              </div>
            </div>
          )}

          {/* SEMESTER RESULT FIELDS */}
          {entryType === 'SEMESTER_RESULT' && (
            <div className="p-4 bg-[#FAF9F5] rounded-xl space-y-3 border border-[#E5E1D8]">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1">SGPA</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.01"
                    value={sgpa}
                    onChange={(e) => setSgpa(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1">Cumulative CGPA</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.01"
                    value={cgpa}
                    onChange={(e) => setCgpa(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1">Total Credits Earned</label>
                  <input
                    type="number"
                    min="0"
                    value={totalCreditsEarned}
                    onChange={(e) => setTotalCreditsEarned(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1">Result Status</label>
                  <select
                    value={resultStatus}
                    onChange={(e) => setResultStatus(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                  >
                    <option value="PASS">PASS</option>
                    <option value="ATKT">ATKT</option>
                    <option value="FAIL">FAIL</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* BACKLOG FIELDS */}
          {entryType === 'BACKLOG' && (
            <div className="p-4 bg-[#FAF9F5] rounded-xl space-y-3 border border-[#E5E1D8]">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1">Exam Session</label>
                  <input
                    type="text"
                    value={examSession}
                    onChange={(e) => setExamSession(e.target.value)}
                    placeholder="e.g. Winter 2026"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252525] mb-1">Attempts Count</label>
                  <input
                    type="number"
                    min="1"
                    value={attemptsCount}
                    onChange={(e) => setAttemptsCount(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#252525] mb-1">Backlog Clearance Status</label>
                <select
                  value={backlogStatus}
                  onChange={(e) => setBacklogStatus(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                >
                  <option value="PENDING">PENDING (Active)</option>
                  <option value="CLEARED">CLEARED (Passed Remedial)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#252525] mb-1">Remarks</label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="e.g. Passed in re-evaluation"
                  className="w-full text-xs px-3 py-2 rounded-xl border border-[#E5E1D8] bg-white text-[#252525] focus:outline-none focus:ring-1 focus:ring-[#174A3A]"
                />
              </div>
            </div>
          )}

          {/* Modal Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2 sm:space-x-3 pt-3 border-t border-[#E5E1D8] text-sm">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto py-2 px-4 text-xs font-semibold text-[#73716B] hover:text-[#252525] rounded-xl hover:bg-[#FAF9F5] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto py-2.5 sm:py-2 px-5 text-xs font-bold text-white bg-[#174A3A] hover:bg-[#1E5846] rounded-xl shadow-sm transition-all disabled:opacity-50"
            >
              {submitting ? 'Saving Record...' : 'Save Academic Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
