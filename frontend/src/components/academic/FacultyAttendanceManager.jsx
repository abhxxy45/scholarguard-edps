import React, { useState, useEffect, useRef } from 'react';
import attendanceApi from '../../api/attendanceApi';
import studentApi from '../../api/studentApi';
import LoadingSpinner from '../common/LoadingSpinner';
import {
  Calendar,
  Clock,
  BookOpen,
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Save,
  CheckCheck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Radio,
  MapPin,
  Play,
  Square,
  Pause,
  RefreshCw,
  Search,
  Edit3,
  Sliders,
  AlertTriangle,
  Compass,
  ArrowRight,
  Info,
  History,
  Eye,
  Check,
  Building,
  Layers
} from 'lucide-react';

export default function FacultyAttendanceManager({ initialSubjectId = null, initialDivisionId = null } = {}) {
  const [authorizedSubjects, setAuthorizedSubjects] = useState([]);
  const [loadingAuthorized, setLoadingAuthorized] = useState(true);
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  // View Mode: 'LIVE' (Modern Live Session & Radar) | 'HISTORY' (My Attendance Sessions) | 'MANUAL' (Fallback Grid)
  const [viewMode, setViewMode] = useState('LIVE');

  // ==========================================
  // LIVE CLASSROOM & RADAR SESSION STATE
  // ==========================================
  const [activeLiveSession, setActiveLiveSession] = useState(null);
  const [loadingLiveSession, setLoadingLiveSession] = useState(false);
  const [sessionSetupOpen, setSessionSetupOpen] = useState(false);
  const [startingSession, setStartingSession] = useState(false);
  const [liveSearchQuery, setLiveSearchQuery] = useState('');
  const [liveFilterStatus, setLiveFilterStatus] = useState('ALL'); // 'ALL' | 'PRESENT' | 'ABSENT' | 'PENDING' | 'LATE'
  const [dirtyStatusMap, setDirtyStatusMap] = useState({});
  const [savingAttendance, setSavingAttendance] = useState(false);
  const [mutatingStudents, setMutatingStudents] = useState({}); // { [studentId]: targetStatus }

  // Concurrency & Stale Response Prevention Refs
  const mutatingStudentsRef = useRef({});
  const recentMutationsRef = useRef({}); // { [studentId]: { status, timestamp } }
  const lastBulkMutationRef = useRef(null); // { status, timestamp }

  // Live Session Setup Form
  const [setupSubjectId, setSetupSubjectId] = useState('');
  const [setupLectureNumber, setSetupLectureNumber] = useState(1);
  const [suggestedLectureNumber, setSuggestedLectureNumber] = useState(1);
  const [fetchingNextNum, setFetchingNextNum] = useState(false);
  const [setupDate, setSetupDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [setupStartTime, setSetupStartTime] = useState('10:00');
  const [setupEndTime, setSetupEndTime] = useState('11:00');
  const [setupRoom, setSetupRoom] = useState('Room 204');
  const [setupMethod, setSetupMethod] = useState('LIVE_CLASSROOM'); // 'LIVE_CLASSROOM' | 'RADAR_GPS'
  const [setupDurationMinutes, setSetupDurationMinutes] = useState(60);
  const [setupRadiusMeters, setSetupRadiusMeters] = useState(50);
  const [setupLatitude, setSetupLatitude] = useState(19.0760);
  const [setupLongitude, setSetupLongitude] = useState(72.8777);
  const [detectingGps, setDetectingGps] = useState(false);
  const [setupNotes, setSetupNotes] = useState('');

  // Manual Override Modal
  const [overrideModalOpen, setOverrideModalOpen] = useState(false);
  const [overrideStudent, setOverrideStudent] = useState(null);
  const [overrideNewStatus, setOverrideNewStatus] = useState('PRESENT');
  const [overrideReason, setOverrideReason] = useState('');
  const [submittingOverride, setSubmittingOverride] = useState(false);

  // Live Countdown & Polling
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [autoSync, setAutoSync] = useState(true);

  // ==========================================
  // FACULTY ATTENDANCE HISTORY STATE
  // ==========================================
  const [historySessions, setHistorySessions] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historySubjectFilter, setHistorySubjectFilter] = useState('');
  const [historyDivisionFilter, setHistoryDivisionFilter] = useState('');
  const [historyDetailModalOpen, setHistoryDetailModalOpen] = useState(false);
  const [selectedHistorySession, setSelectedHistorySession] = useState(null);
  const [loadingHistoryDetail, setLoadingHistoryDetail] = useState(false);

  // ==========================================
  // MANUAL FALLBACK ROLL CALL STATE
  // ==========================================
  const [selectedDivisionId, setSelectedDivisionId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [attendanceDate, setAttendanceDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [sessionSlot, setSessionSlot] = useState('Lecture 1 (09:00 - 10:00 AM)');
  const [students, setStudents] = useState([]);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [previouslyRecorded, setPreviouslyRecorded] = useState(false);
  const [savingManual, setSavingManual] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const roomPresets = [
    'Room 204',
    'Room 105',
    'Computer Lab 1',
    'Computer Lab 2',
    'AI & Robotics Lab',
    'Seminar Hall 1'
  ];

  const sessionSlots = [
    'Lecture 1 (09:00 - 10:00 AM)',
    'Lecture 2 (10:15 - 11:15 AM)',
    'Lecture 3 (11:30 - 12:30 PM)',
    'Lecture 4 (01:30 - 02:30 PM)',
    'Lecture 5 (02:45 - 03:45 PM)'
  ];

  // Initial load
  useEffect(() => {
    loadAuthorizedSubjects();
    checkActiveSession();
  }, []);

  // When setupSubjectId changes, auto-fetch next lecture number
  useEffect(() => {
    if (setupSubjectId) {
      const assignment = authorizedSubjects.find((s) => String(s.subjectId) === String(setupSubjectId));
      if (assignment) {
        fetchNextLectureNumber(assignment.subjectId, assignment.divisionId);
      }
    }
  }, [setupSubjectId]);

  // Sync timer for live session
  useEffect(() => {
    if (activeLiveSession && activeLiveSession.status === 'ACTIVE') {
      setRemainingSeconds(activeLiveSession.remainingSeconds || 0);

      const countdownInterval = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            checkActiveSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      let syncInterval = null;
      if (autoSync) {
        syncInterval = setInterval(() => {
          refreshLiveSession(activeLiveSession.id, true);
        }, 5000);
      }

      return () => {
        clearInterval(countdownInterval);
        if (syncInterval) clearInterval(syncInterval);
      };
    }
  }, [activeLiveSession?.id, activeLiveSession?.status, autoSync]);

  const fetchNextLectureNumber = async (subId, divId) => {
    try {
      setFetchingNextNum(true);
      const res = await attendanceApi.getNextLectureNumber(subId, divId);
      const nextNum = res.nextLectureNumber || 1;
      setSetupLectureNumber(nextNum);
      setSuggestedLectureNumber(nextNum);
    } catch (e) {
      console.warn('Failed to fetch next lecture number:', e);
    } finally {
      setFetchingNextNum(false);
    }
  };

  const loadAuthorizedSubjects = async () => {
    try {
      setLoadingAuthorized(true);
      const data = await attendanceApi.getFacultyAuthorizedSubjects();
      setAuthorizedSubjects(data || []);

      if (data && data.length > 0) {
        let target = data[0];
        if (initialSubjectId) {
          const found = data.find((d) => String(d.subjectId) === String(initialSubjectId) || String(d.id) === String(initialSubjectId));
          if (found) target = found;
        }
        setSelectedAssignment(target);
        setSelectedDivisionId(String(target.divisionId));
        setSelectedSubjectId(String(target.subjectId));
        setSetupSubjectId(String(target.subjectId));
        fetchNextLectureNumber(target.subjectId, target.divisionId);
      }
    } catch (err) {
      console.error('Failed to load authorized subjects:', err);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load authorized teaching subjects.'
      });
    } finally {
      setLoadingAuthorized(false);
    }
  };

  const checkActiveSession = async () => {
    try {
      setLoadingLiveSession(true);
      const active = await attendanceApi.getActiveSession();
      setActiveLiveSession(active || null);
      if (active) {
        setViewMode('LIVE');
      }
    } catch (err) {
      console.warn('Error checking active live session:', err);
    } finally {
      setLoadingLiveSession(false);
    }
  };

  const refreshLiveSession = async (sessionId, silent = false) => {
    try {
      if (!silent) setLoadingLiveSession(true);
      const updated = await attendanceApi.getLiveSessionDetails(sessionId);
      if (!updated) return;

      // PREVENT STALE API DATA FROM OVERWRITING RECENT LOCAL ATTENDANCE MUTATIONS
      setActiveLiveSession((prev) => {
        if (!prev) return updated;

        const now = Date.now();
        const mergedStudents = (updated.students || []).map((serverStudent) => {
          const sId = serverStudent.studentId;

          // 1. If currently in-flight mutating, keep local state
          if (mutatingStudentsRef.current[sId]) {
            const local = prev.students?.find((s) => s.studentId === sId);
            return local || serverStudent;
          }

          // 2. If mutated recently within 15s safety window
          const recent = recentMutationsRef.current[sId];
          if (recent) {
            if (serverStudent.status === recent.status) {
              // Server has caught up with latest status
              delete recentMutationsRef.current[sId];
              return serverStudent;
            } else if (now - recent.timestamp < 15000) {
              // Server response is stale (captured before mutation completed)
              const local = prev.students?.find((s) => s.studentId === sId);
              return {
                ...serverStudent,
                status: recent.status,
                verificationStatus: 'RECORDED',
                recordedAt: local?.recordedAt || serverStudent.recordedAt
              };
            } else {
              delete recentMutationsRef.current[sId];
              return serverStudent;
            }
          }

          // 3. If recent bulk mutation within 15s safety window
          const bulk = lastBulkMutationRef.current;
          if (bulk && now - bulk.timestamp < 15000) {
            if (serverStudent.status !== bulk.status) {
              return {
                ...serverStudent,
                status: bulk.status,
                verificationStatus: 'RECORDED'
              };
            }
          }

          return serverStudent;
        });

        // Recalculate KPI counts based on merged students
        const pres = mergedStudents.filter((s) => s.status === 'PRESENT').length;
        const late = mergedStudents.filter((s) => s.status === 'LATE').length;
        const abs = mergedStudents.filter((s) => s.status === 'ABSENT').length;
        const pend = mergedStudents.filter((s) => s.status === 'PENDING').length;

        return {
          ...updated,
          students: mergedStudents,
          presentCount: pres,
          lateCount: late,
          absentCount: abs,
          pendingCount: pend
        };
      });

      setRemainingSeconds(updated.remainingSeconds || 0);
    } catch (err) {
      if (!silent) console.error('Failed to sync live session:', err);
    } finally {
      if (!silent) setLoadingLiveSession(false);
    }
  };

  // Browser GPS auto-detection
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.');
      return;
    }
    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setSetupLatitude(Number(pos.coords.latitude.toFixed(6)));
        setSetupLongitude(Number(pos.coords.longitude.toFixed(6)));
        setDetectingGps(false);
      },
      (err) => {
        console.warn('GPS detection failed, using defaults:', err);
        setDetectingGps(false);
        alert('Could not retrieve device GPS coordinates. Using campus default.');
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  // Start Live Session
  const handleStartLiveSession = async (e) => {
    if (e) e.preventDefault();
    const assignment = authorizedSubjects.find((s) => String(s.subjectId) === String(setupSubjectId));
    if (!assignment) {
      alert('Please select an explicitly assigned course/subject.');
      return;
    }

    try {
      setStartingSession(true);
      setFeedback(null);

      const slotText = `${setupStartTime} - ${setupEndTime}`;

      const payload = {
        courseId: assignment.courseId,
        divisionId: assignment.divisionId,
        semesterId: assignment.semesterId,
        subjectId: assignment.subjectId,
        lectureNumber: Number(setupLectureNumber) || 1,
        room: setupRoom || 'Room 204',
        sessionSlot: slotText,
        attendanceMethod: setupMethod,
        durationMinutes: Number(setupDurationMinutes),
        radiusMeters: Number(setupRadiusMeters),
        latitude: setupMethod === 'RADAR_GPS' ? Number(setupLatitude) : null,
        longitude: setupMethod === 'RADAR_GPS' ? Number(setupLongitude) : null,
        notes: setupNotes
      };

      const newSession = await attendanceApi.startLiveSession(payload);
      setActiveLiveSession(newSession);
      setDirtyStatusMap({});
      setSessionSetupOpen(false);
      setViewMode('LIVE');
      setFeedback({
        type: 'success',
        message: `Lecture ${newSession.lectureNumber || setupLectureNumber} attendance initiated! PIN Code: ${newSession.sessionCode}`
      });
    } catch (err) {
      console.error('Failed to start live attendance session:', err);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to start live attendance session.'
      });
    } finally {
      setStartingSession(false);
    }
  };

  // Quick Bulk Mark: All Present or All Absent
  const handleQuickBulkMark = async (status) => {
    if (!activeLiveSession || savingAttendance) return;
    try {
      setSavingAttendance(true);
      const now = Date.now();
      lastBulkMutationRef.current = { status, timestamp: now };

      // Optimistically update all students immediately
      setActiveLiveSession((prev) => {
        if (!prev || !prev.students) return prev;
        const updatedStudents = prev.students.map((st) => {
          recentMutationsRef.current[st.studentId] = { status, timestamp: now };
          return {
            ...st,
            status,
            method: 'MANUAL',
            verificationStatus: 'RECORDED',
            recordedAt: new Date().toISOString()
          };
        });

        return {
          ...prev,
          students: updatedStudents,
          presentCount: status === 'PRESENT' ? updatedStudents.length : 0,
          lateCount: status === 'LATE' ? updatedStudents.length : 0,
          absentCount: status === 'ABSENT' ? updatedStudents.length : 0,
          pendingCount: status === 'PENDING' ? updatedStudents.length : 0
        };
      });

      const updated = await attendanceApi.bulkMarkLiveSession(activeLiveSession.id, status);
      setActiveLiveSession(updated);
      setDirtyStatusMap({});
      setFeedback({
        type: 'success',
        message: `Marked all students as ${status}.`
      });
    } catch (err) {
      console.error('Failed to bulk mark attendance:', err);
      lastBulkMutationRef.current = null;
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to bulk mark attendance. Please try again.'
      });
    } finally {
      setSavingAttendance(false);
    }
  };

  // Fast single-student toggle (Present / Absent / Late) with IMMEDIATE backend persistence
  const handleQuickToggleStudent = async (studentId, newStatus) => {
    if (!activeLiveSession) return;

    // Prevent duplicate rapid clicks on the same student while save is in flight
    if (mutatingStudentsRef.current[studentId]) return;

    const currentStudent = activeLiveSession.students?.find((s) => s.studentId === studentId);
    if (!currentStudent) return;
    const previousStatus = currentStudent.status;

    if (previousStatus === newStatus) return;

    const now = Date.now();
    mutatingStudentsRef.current[studentId] = newStatus;
    setMutatingStudents((prev) => ({ ...prev, [studentId]: newStatus }));
    recentMutationsRef.current[studentId] = { status: newStatus, timestamp: now };

    // 1. Optimistic update
    setActiveLiveSession((prev) => {
      if (!prev || !prev.students) return prev;
      const updatedStudents = prev.students.map((st) => {
        if (st.studentId === studentId) {
          return {
            ...st,
            status: newStatus,
            method: 'MANUAL',
            verificationStatus: 'RECORDED',
            recordedAt: new Date().toISOString()
          };
        }
        return st;
      });

      const pres = updatedStudents.filter((s) => s.status === 'PRESENT').length;
      const late = updatedStudents.filter((s) => s.status === 'LATE').length;
      const abs = updatedStudents.filter((s) => s.status === 'ABSENT').length;
      const pend = updatedStudents.filter((s) => s.status === 'PENDING').length;

      return {
        ...prev,
        students: updatedStudents,
        presentCount: pres,
        lateCount: late,
        absentCount: abs,
        pendingCount: pend
      };
    });

    // 2. Persist immediately to backend
    try {
      const savedEntry = await attendanceApi.markStudentAttendance(
        activeLiveSession.id,
        studentId,
        newStatus,
        'Direct faculty attendance entry'
      );

      // Backend confirmed save!
      setActiveLiveSession((prev) => {
        if (!prev || !prev.students) return prev;
        const updatedStudents = prev.students.map((st) => {
          if (st.studentId === studentId) {
            return {
              ...st,
              status: savedEntry?.status || newStatus,
              verificationStatus: savedEntry?.verificationStatus || 'RECORDED',
              recordedAt: savedEntry?.recordedAt || new Date().toISOString(),
              method: savedEntry?.method || 'MANUAL',
              auditedBy: savedEntry?.auditedBy || 'Faculty'
            };
          }
          return st;
        });
        return { ...prev, students: updatedStudents };
      });

      recentMutationsRef.current[studentId] = {
        status: savedEntry?.status || newStatus,
        timestamp: Date.now()
      };
    } catch (err) {
      console.error(`Failed to save attendance ${newStatus} for student ${studentId}:`, err);

      // Revert to previous status ONLY because the save actually failed!
      setActiveLiveSession((prev) => {
        if (!prev || !prev.students) return prev;
        const revertedStudents = prev.students.map((st) => {
          if (st.studentId === studentId) {
            return { ...st, status: previousStatus };
          }
          return st;
        });

        const pres = revertedStudents.filter((s) => s.status === 'PRESENT').length;
        const late = revertedStudents.filter((s) => s.status === 'LATE').length;
        const abs = revertedStudents.filter((s) => s.status === 'ABSENT').length;
        const pend = revertedStudents.filter((s) => s.status === 'PENDING').length;

        return {
          ...prev,
          students: revertedStudents,
          presentCount: pres,
          lateCount: late,
          absentCount: abs,
          pendingCount: pend
        };
      });

      delete recentMutationsRef.current[studentId];

      setFeedback({
        type: 'error',
        message: 'Unable to save attendance. Please try again.'
      });
    } finally {
      delete mutatingStudentsRef.current[studentId];
      setMutatingStudents((prev) => {
        const copy = { ...prev };
        delete copy[studentId];
        return copy;
      });
    }
  };

  // Save Attendance Batch
  const handleSaveAttendance = async () => {
    if (!activeLiveSession || savingAttendance) return;
    try {
      setSavingAttendance(true);
      const studentUpdates = activeLiveSession.students.map((st) => ({
        studentId: String(st.studentId),
        status: dirtyStatusMap[st.studentId] || st.status
      }));

      const updated = await attendanceApi.saveAttendanceBatch(activeLiveSession.id, studentUpdates);
      const now = Date.now();
      (updated.students || []).forEach((st) => {
        recentMutationsRef.current[st.studentId] = { status: st.status, timestamp: now };
      });
      setActiveLiveSession(updated);
      setDirtyStatusMap({});
      setFeedback({
        type: 'success',
        message: 'Attendance records saved successfully to database!'
      });
    } catch (err) {
      console.error('Failed to save attendance batch:', err);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to persist attendance changes.'
      });
    } finally {
      setSavingAttendance(false);
    }
  };

  // End Live Session
  const handleEndLiveSession = async () => {
    if (!activeLiveSession) return;
    if (!window.confirm('Are you sure you want to end this attendance session? Unchecked students will remain marked as Absent.')) {
      return;
    }

    try {
      setLoadingLiveSession(true);
      const ended = await attendanceApi.endLiveSession(activeLiveSession.id);
      setActiveLiveSession(ended);
      setFeedback({
        type: 'success',
        message: `Lecture ended. ${ended.presentCount} Present, ${ended.absentCount} Absent.`
      });
    } catch (err) {
      console.error('Failed to end session:', err);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to end live session.'
      });
    } finally {
      setLoadingLiveSession(false);
    }
  };

  // Pause / Resume Session
  const handlePauseResumeSession = async () => {
    if (!activeLiveSession) return;
    try {
      const updated = await attendanceApi.pauseOrResumeLiveSession(activeLiveSession.id);
      setActiveLiveSession(updated);
    } catch (err) {
      console.error('Failed to pause/resume session:', err);
    }
  };

  // Submit Manual Override Modal
  const handleSubmitOverride = async (e) => {
    if (e) e.preventDefault();
    if (!activeLiveSession || !overrideStudent) return;

    try {
      setSubmittingOverride(true);
      await attendanceApi.manualAttendanceOverride(activeLiveSession.id, {
        studentId: overrideStudent.studentId,
        status: overrideNewStatus,
        reason: overrideReason || 'Manual faculty override'
      });

      recentMutationsRef.current[overrideStudent.studentId] = {
        status: overrideNewStatus,
        timestamp: Date.now()
      };

      await refreshLiveSession(activeLiveSession.id, true);
      setOverrideModalOpen(false);
      setOverrideStudent(null);
      setOverrideReason('');
      setFeedback({
        type: 'success',
        message: `Attendance corrected for ${overrideStudent.studentName}.`
      });
    } catch (err) {
      console.error('Failed to override student attendance:', err);
      alert(err.response?.data?.message || 'Failed to submit override.');
    } finally {
      setSubmittingOverride(false);
    }
  };

  // Load Session History
  const loadHistorySessions = async () => {
    try {
      setLoadingHistory(true);
      const params = {};
      if (historySubjectFilter) params.subjectId = historySubjectFilter;
      if (historyDivisionFilter) params.divisionId = historyDivisionFilter;
      const list = await attendanceApi.getFacultyAttendanceHistory(params);
      setHistorySessions(list || []);
    } catch (e) {
      console.warn('Failed to load history sessions:', e);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (viewMode === 'HISTORY') {
      loadHistorySessions();
    }
  }, [viewMode, historySubjectFilter, historyDivisionFilter]);

  const handleOpenHistoryDetail = async (sessionId) => {
    try {
      setLoadingHistoryDetail(true);
      setHistoryDetailModalOpen(true);
      const detail = await attendanceApi.getLiveSessionDetails(sessionId);
      setSelectedHistorySession(detail);
    } catch (e) {
      console.error('Failed to load session details:', e);
    } finally {
      setLoadingHistoryDetail(false);
    }
  };

  // Format seconds to MM:SS
  const formatCountdown = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Filter student list
  const filteredStudents = (activeLiveSession?.students || []).filter((st) => {
    const matchesSearch =
      liveSearchQuery === '' ||
      st.studentName.toLowerCase().includes(liveSearchQuery.toLowerCase()) ||
      st.rollNumber.toLowerCase().includes(liveSearchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (liveFilterStatus === 'ALL') return true;
    if (liveFilterStatus === 'PENDING') return st.verificationStatus === 'PENDING';
    return st.status === liveFilterStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-2 rounded-xl bg-[#E8F3EE] dark:bg-[#1A332B] text-[#174A3A] dark:text-[#74D5A4]">
                <Calendar className="w-5 h-5" />
              </span>
              <div>
                <h1 className="text-xl font-black text-[#252525] dark:text-white uppercase tracking-wider">
                  Attendance
                </h1>
                <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                  Take and manage lecture attendance
                </p>
              </div>
            </div>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center bg-[#FAF9F5] dark:bg-[#151817] p-1 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] self-start md:self-center">
            <button
              type="button"
              onClick={() => setViewMode('LIVE')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'LIVE'
                  ? 'bg-[#174A3A] text-white shadow-xs'
                  : 'text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Live Attendance</span>
              {activeLiveSession && activeLiveSession.status === 'ACTIVE' && (
                <span className="w-2 h-2 rounded-full bg-[#74D5A4] animate-ping" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setViewMode('HISTORY')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'HISTORY'
                  ? 'bg-[#174A3A] text-white shadow-xs'
                  : 'text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Session History</span>
            </button>
          </div>
        </div>

        {/* MY TEACHING SUBJECTS CARDS */}
        <div className="border-t border-[#E5E1D8] dark:border-[#2C3330] pt-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F] flex items-center space-x-2">
              <BookOpen className="w-4 h-4 text-[#174A3A] dark:text-[#74D5A4]" />
              <span>My Teaching Subjects ({authorizedSubjects.length})</span>
            </div>
            {!activeLiveSession && (
              <button
                type="button"
                onClick={() => setSessionSetupOpen(true)}
                className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-bold shadow-xs cursor-pointer transition-all"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Take Attendance</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {authorizedSubjects.map((sub) => {
              const isSelected = String(setupSubjectId) === String(sub.subjectId);
              return (
                <div
                  key={sub.assignmentId}
                  className={`p-4 rounded-xl border transition-all text-left flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#E8F3EE]/40 dark:bg-[#1A332B]/40 border-[#174A3A] dark:border-[#74D5A4] ring-1 ring-[#174A3A]/30'
                      : 'bg-[#FAF9F5] dark:bg-[#151817] border-[#E5E1D8] dark:border-[#2C3330] hover:border-[#B5B0A4]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-white dark:bg-[#232926] text-[#174A3A] dark:text-[#74D5A4] border border-[#E5E1D8] dark:border-[#2C3330]">
                        {sub.subjectCode}
                      </span>
                      <span className="text-[10px] font-bold text-[#73716B] dark:text-[#9DA39F]">
                        Semester {sub.semesterNumber || 1}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-[#252525] dark:text-white mt-1.5 leading-snug" title={sub.subjectName}>
                      {sub.subjectName}
                    </h4>
                    <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">
                      {sub.courseName || 'Program'} · Division {sub.divisionName}
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#E5E1D8]/60 dark:border-[#2C3330]/60 flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#174A3A] dark:text-[#74D5A4] flex items-center space-x-1">
                      <Users className="w-3.5 h-3.5" />
                      <span>30 Students</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        setSetupSubjectId(String(sub.subjectId));
                        setSelectedDivisionId(String(sub.divisionId));
                        setSelectedSubjectId(String(sub.subjectId));
                        fetchNextLectureNumber(sub.subjectId, sub.divisionId);
                        setSessionSetupOpen(true);
                      }}
                      className="px-3 py-1 rounded-lg bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-bold shadow-xs cursor-pointer flex items-center space-x-1"
                    >
                      <span>Take Attendance</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Global Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs font-semibold flex items-center space-x-2 transition-all ${
            feedback.type === 'success'
              ? 'bg-[#E8F3EE] dark:bg-[#1A332B] text-[#174A3A] dark:text-[#74D5A4] border-[#74D5A4]'
              : 'bg-[#FAF0F0] dark:bg-[#381E1E] text-[#B84A4A] dark:text-[#FFA3A3] border-[#EABBBB]'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span className="min-w-0">{feedback.message}</span>
        </div>
      )}

      {/* ========================================================
          VIEW MODE 1: LIVE LECTURE ATTENDANCE
          ======================================================== */}
      {viewMode === 'LIVE' && (
        <div className="space-y-6">
          {activeLiveSession ? (
            <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-6 shadow-xs space-y-6">
              {/* Live Attendance Header */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-2xl bg-[#174A3A] text-white shadow-sm">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white font-mono text-xs font-bold">
                      {activeLiveSession.subjectCode}
                    </span>
                    <span className="text-xs text-[#D1DFD8]">
                      {activeLiveSession.courseName || 'Program'} · Div {activeLiveSession.divisionName} · Sem {activeLiveSession.semesterNumber}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#D97757] text-white font-mono text-xs font-bold">
                      Lecture {activeLiveSession.lectureNumber || 1}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      activeLiveSession.status === 'ACTIVE'
                        ? 'bg-[#74D5A4] text-[#10352A]'
                        : (activeLiveSession.status === 'PAUSED' ? 'bg-[#FFE28A] text-[#543E00]' : 'bg-white/20 text-white')
                    }`}>
                      {activeLiveSession.status}
                    </span>
                  </div>

                  <h2 className="text-xl font-black text-white mt-1.5">
                    {activeLiveSession.subjectName}
                  </h2>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#FAF9F5] font-mono mt-1">
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-[#74D5A4]" />
                      <span>{activeLiveSession.sessionSlot || '10:00 AM - 11:00 AM'}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center space-x-1">
                      <Building className="w-3.5 h-3.5 text-[#74D5A4]" />
                      <span>{activeLiveSession.room || 'Room 204'}</span>
                    </span>
                    <span>•</span>
                    <span>Method: {activeLiveSession.attendanceMethod}</span>
                    {activeLiveSession.attendanceMethod === 'RADAR_GPS' && (
                      <span>({activeLiveSession.radiusMeters}m Zone)</span>
                    )}
                  </div>
                </div>

                {/* PIN Code & Timer */}
                <div className="flex flex-wrap items-center gap-4 bg-[#10352A] p-4 rounded-xl border border-[#235847] self-start lg:self-center">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#A8BEB5]">
                      Session PIN
                    </div>
                    <div className="font-mono text-xl font-black text-white tracking-widest">
                      {activeLiveSession.sessionCode}
                    </div>
                  </div>

                  <div className="h-8 w-px bg-[#235847]" />

                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#A8BEB5]">
                      Remaining
                    </div>
                    <div className="font-mono text-xl font-black text-[#74D5A4] flex items-center space-x-1.5">
                      <Clock className="w-4 h-4 animate-spin text-[#74D5A4]" style={{ animationDuration: '6s' }} />
                      <span>{formatCountdown(remainingSeconds)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Attendance Summary KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
                <div className="p-4 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330]">
                  <div className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] uppercase">Total Students</div>
                  <div className="text-2xl font-black text-[#252525] dark:text-white mt-1">
                    {activeLiveSession.totalStudents || 30}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#E8F3EE] dark:bg-[#1A332B] border border-[#74D5A4]/40">
                  <div className="text-[11px] font-semibold text-[#174A3A] dark:text-[#74D5A4] uppercase flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Present</span>
                  </div>
                  <div className="text-2xl font-black text-[#174A3A] dark:text-[#74D5A4] mt-1">
                    {activeLiveSession.presentCount || 0}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF0F0] dark:bg-[#381E1E] border border-[#D97757]/40">
                  <div className="text-[11px] font-semibold text-[#D97757] dark:text-[#FFA07A] uppercase flex items-center space-x-1">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Absent</span>
                  </div>
                  <div className="text-2xl font-black text-[#D97757] dark:text-[#FFA07A] mt-1">
                    {activeLiveSession.absentCount || 0}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330]">
                  <div className="text-[11px] font-semibold text-[#73716B] dark:text-[#9DA39F] uppercase flex items-center space-x-1">
                    <Radio className="w-3.5 h-3.5" />
                    <span>Pending</span>
                  </div>
                  <div className="text-2xl font-black text-[#73716B] dark:text-[#9DA39F] mt-1">
                    {activeLiveSession.pendingCount ?? (activeLiveSession.totalStudents - (activeLiveSession.presentCount + activeLiveSession.lateCount))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#FFF9E6] dark:bg-[#2E2818] border border-[#FFE28A]/40">
                  <div className="text-[11px] font-semibold text-[#8C6D1F] dark:text-[#FFE28A] uppercase flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Late</span>
                  </div>
                  <div className="text-2xl font-black text-[#8C6D1F] dark:text-[#FFE28A] mt-1">
                    {activeLiveSession.lateCount || 0}
                  </div>
                </div>
              </div>

              {/* Fast UX Action Toolbar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-[#E5E1D8] dark:border-[#2C3330]">
                {/* Search & Filters */}
                <div className="flex flex-wrap items-center gap-2 flex-1">
                  <div className="relative min-w-[220px]">
                    <Search className="w-4 h-4 text-[#73716B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={liveSearchQuery}
                      onChange={(e) => setLiveSearchQuery(e.target.value)}
                      placeholder="Search student or roll number..."
                      className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-xs font-semibold focus:outline-hidden"
                    />
                  </div>

                  {/* Filter Pills */}
                  <div className="flex items-center space-x-1 bg-[#FAF9F5] dark:bg-[#151817] p-1 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330]">
                    {['ALL', 'PRESENT', 'ABSENT', 'PENDING'].map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setLiveFilterStatus(f)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                          liveFilterStatus === f
                            ? 'bg-[#174A3A] text-white'
                            : 'text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickBulkMark('PRESENT')}
                    disabled={savingAttendance}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#E8F3EE] hover:bg-[#D4E8DE] border border-[#74D5A4] text-xs font-bold text-[#174A3A] cursor-pointer shadow-2xs"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark All Present</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickBulkMark('ABSENT')}
                    disabled={savingAttendance}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#FFF5F2] hover:bg-[#FFE8E2] border border-[#D97757]/40 text-xs font-bold text-[#D97757] cursor-pointer shadow-2xs"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Mark All Absent</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveAttendance}
                    disabled={savingAttendance}
                    className="inline-flex items-center space-x-1.5 px-4 py-1.5 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingAttendance ? 'Saving...' : 'Save Attendance'}</span>
                  </button>

                  {activeLiveSession.status === 'ACTIVE' ? (
                    <button
                      type="button"
                      onClick={handlePauseResumeSession}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#FAF9F5] dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] text-xs font-bold text-[#8C6D1F] dark:text-[#FFE28A] cursor-pointer"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </button>
                  ) : activeLiveSession.status === 'PAUSED' ? (
                    <button
                      type="button"
                      onClick={handlePauseResumeSession}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#174A3A] text-white text-xs font-bold cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Resume</span>
                    </button>
                  ) : null}

                  {activeLiveSession.status !== 'ENDED' && (
                    <button
                      type="button"
                      onClick={handleEndLiveSession}
                      className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-[#D97757] hover:bg-[#C26243] text-white text-xs font-bold shadow-xs cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>End Lecture</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Student Attendance Table & Mobile Cards */}
              <div className="border border-[#E5E1D8] dark:border-[#2C3330] rounded-xl overflow-hidden">
                {/* Mobile Student Cards View (Below md breakpoint) */}
                <div className="block md:hidden divide-y divide-[#E5E1D8] dark:divide-[#2C3330] p-3 space-y-3">
                  {filteredStudents.length === 0 ? (
                    <div className="py-8 text-center text-[#73716B] dark:text-[#9DA39F] text-xs">
                      No students match current search or filter.
                    </div>
                  ) : (
                    filteredStudents.map((st, idx) => {
                      const isSavingStudent = Boolean(mutatingStudents[st.studentId]);
                      const targetMutation = mutatingStudents[st.studentId];
                      const isPresent = st.status === 'PRESENT';
                      const isLate = st.status === 'LATE';
                      const isAbsent = st.status === 'ABSENT';

                      return (
                        <div key={st.studentId} className="pt-3 first:pt-0 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start space-x-2.5 min-w-0">
                              <span className="font-mono text-[11px] font-bold text-[#73716B] mt-0.5 shrink-0">
                                #{String(idx + 1).padStart(2, '0')}
                              </span>
                              <div className="min-w-0">
                                <div className="font-bold text-xs text-[#252525] dark:text-white truncate">
                                  {st.studentName}
                                </div>
                                <div className="text-[11px] font-mono text-[#73716B] dark:text-[#9DA39F]">
                                  {st.rollNumber}
                                </div>
                              </div>
                            </div>

                            {/* Status Badge */}
                            <div>
                              {isSavingStudent ? (
                                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#E8F3EE] dark:bg-[#1A332B] text-[#174A3A] dark:text-[#74D5A4] border border-[#74D5A4]/40 animate-pulse">
                                  <RefreshCw className="w-3 h-3 animate-spin text-[#174A3A] dark:text-[#74D5A4]" />
                                  <span>Saving</span>
                                </span>
                              ) : (
                                <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                  isPresent
                                    ? 'bg-[#E8F3EE] dark:bg-[#1A332B] text-[#174A3A] dark:text-[#74D5A4]'
                                    : (isLate
                                        ? 'bg-[#FFF9E6] dark:bg-[#2E2818] text-[#8C6D1F] dark:text-[#FFE28A]'
                                        : (isAbsent
                                            ? 'bg-[#FFF5F2] dark:bg-[#381E1E] text-[#D97757] dark:text-[#FFA07A]'
                                            : 'bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] border border-[#E5E1D8] dark:border-[#2C3330]'))
                                }`}>
                                  {isPresent ? <CheckCircle2 className="w-3 h-3" /> : isLate ? <Clock className="w-3 h-3" /> : isAbsent ? <XCircle className="w-3 h-3" /> : <Radio className="w-3 h-3 text-[#73716B]" />}
                                  <span>{isPresent ? 'PRESENT' : (isLate ? 'LATE' : (isAbsent ? 'ABSENT' : 'PENDING'))}</span>
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Large Touch Attendance Toggle Buttons (Accessible >= 44x44px targets) */}
                          <div className="grid grid-cols-4 gap-2 pt-1">
                            <button
                              type="button"
                              disabled={isSavingStudent}
                              onClick={() => handleQuickToggleStudent(st.studentId, 'PRESENT')}
                              className={`h-11 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center space-x-1 active:scale-95 ${
                                isPresent
                                  ? 'bg-[#174A3A] text-white shadow-xs ring-2 ring-[#174A3A]/40'
                                  : 'bg-white dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] text-[#174A3A] dark:text-[#74D5A4] hover:bg-[#E8F3EE]'
                              } ${isSavingStudent ? 'opacity-60 cursor-not-allowed' : ''}`}
                            >
                              {isSavingStudent && targetMutation === 'PRESENT' ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>P</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              disabled={isSavingStudent}
                              onClick={() => handleQuickToggleStudent(st.studentId, 'ABSENT')}
                              className={`h-11 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center space-x-1 active:scale-95 ${
                                isAbsent
                                  ? 'bg-[#D97757] text-white shadow-xs ring-2 ring-[#D97757]/40'
                                  : 'bg-white dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] text-[#D97757] dark:text-[#FFA07A] hover:bg-[#FFF5F2]'
                              } ${isSavingStudent ? 'opacity-60 cursor-not-allowed' : ''}`}
                            >
                              {isSavingStudent && targetMutation === 'ABSENT' ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <>
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>A</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              disabled={isSavingStudent}
                              onClick={() => handleQuickToggleStudent(st.studentId, 'LATE')}
                              className={`h-11 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center space-x-1 active:scale-95 ${
                                isLate
                                  ? 'bg-[#8C6D1F] text-white shadow-xs ring-2 ring-[#8C6D1F]/40'
                                  : 'bg-white dark:bg-[#232926] border border-[#E5E1D8] dark:border-[#2C3330] text-[#8C6D1F] dark:text-[#FFE28A] hover:bg-[#FFF9E6]'
                              } ${isSavingStudent ? 'opacity-60 cursor-not-allowed' : ''}`}
                            >
                              {isSavingStudent && targetMutation === 'LATE' ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <>
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>L</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setOverrideStudent(st);
                                setOverrideNewStatus(st.status === 'PRESENT' ? 'ABSENT' : 'PRESENT');
                                setOverrideModalOpen(true);
                              }}
                              className="h-11 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] hover:bg-[#EFECE2] text-[#73716B] dark:text-[#9DA39F] cursor-pointer flex items-center justify-center"
                              title="Audit Correction"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Desktop Full Table View (Visible md and above) */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAF9F5] dark:bg-[#151817] text-[#73716B] dark:text-[#9DA39F] uppercase text-[10px] font-bold tracking-wider border-b border-[#E5E1D8] dark:border-[#2C3330]">
                      <tr>
                        <th className="px-4 py-3 w-12">#</th>
                        <th className="px-4 py-3">Student Name</th>
                        <th className="px-4 py-3">Roll Number</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Marked At</th>
                        <th className="px-4 py-3">Method</th>
                        <th className="px-4 py-3 text-right">Quick Toggle / Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E1D8] dark:divide-[#2C3330] text-[#252525] dark:text-[#EBE8E1]">
                      {filteredStudents.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-8 text-center text-[#73716B] dark:text-[#9DA39F]">
                            No students match current search or filter.
                          </td>
                        </tr>
                      ) : (
                        filteredStudents.map((st, idx) => {
                          const isSavingStudent = Boolean(mutatingStudents[st.studentId]);
                          const targetMutation = mutatingStudents[st.studentId];
                          const isPresent = st.status === 'PRESENT';
                          const isLate = st.status === 'LATE';
                          const isAbsent = st.status === 'ABSENT';
                          const isPending = !st.status || st.status === 'PENDING';

                          return (
                            <tr key={st.studentId} className="hover:bg-[#FAF9F5]/70 dark:hover:bg-[#1E2320]/70 transition-colors">
                              <td className="px-4 py-3 font-mono text-[11px] text-[#73716B]">
                                {String(idx + 1).padStart(2, '0')}
                              </td>
                              <td className="px-4 py-3 font-bold">
                                {st.studentName}
                              </td>
                              <td className="px-4 py-3 font-mono font-semibold">
                                {st.rollNumber}
                              </td>
                              <td className="px-4 py-3">
                                {isSavingStudent ? (
                                  <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F3EE] dark:bg-[#1A332B] text-[#174A3A] dark:text-[#74D5A4] border border-[#74D5A4]/40 animate-pulse">
                                    <RefreshCw className="w-3 h-3 animate-spin text-[#174A3A] dark:text-[#74D5A4]" />
                                    <span>Saving...</span>
                                  </span>
                                ) : (
                                  <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                    isPresent
                                      ? 'bg-[#E8F3EE] dark:bg-[#1A332B] text-[#174A3A] dark:text-[#74D5A4]'
                                      : (isLate
                                          ? 'bg-[#FFF9E6] dark:bg-[#2E2818] text-[#8C6D1F] dark:text-[#FFE28A]'
                                          : (isAbsent
                                              ? 'bg-[#FFF5F2] dark:bg-[#381E1E] text-[#D97757] dark:text-[#FFA07A]'
                                              : 'bg-[#FAF9F5] dark:bg-[#232926] text-[#73716B] dark:text-[#9DA39F] border border-[#E5E1D8] dark:border-[#2C3330]'))
                                  }`}>
                                    {isPresent ? (
                                      <CheckCircle2 className="w-3 h-3" />
                                    ) : isLate ? (
                                      <Clock className="w-3 h-3" />
                                    ) : isAbsent ? (
                                      <XCircle className="w-3 h-3" />
                                    ) : (
                                      <Radio className="w-3 h-3 text-[#73716B]" />
                                    )}
                                    <span>{isPresent ? 'PRESENT ✓' : (isLate ? 'LATE ✓' : (isAbsent ? 'ABSENT' : 'PENDING'))}</span>
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 font-mono text-[11px] text-[#73716B] dark:text-[#9DA39F]">
                                {st.recordedAt ? new Date(st.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                              </td>
                              <td className="px-4 py-3 font-mono text-[11px] text-[#73716B] dark:text-[#9DA39F]">
                                {st.method || 'Classroom'}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="inline-flex items-center space-x-1.5">
                                  {/* Quick P / A / L Buttons with lock & indicators */}
                                  <button
                                    type="button"
                                    disabled={isSavingStudent}
                                    onClick={() => handleQuickToggleStudent(st.studentId, 'PRESENT')}
                                    className={`min-w-[32px] h-7 px-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer inline-flex items-center justify-center space-x-0.5 ${
                                      isPresent
                                        ? 'bg-[#174A3A] text-white shadow-2xs ring-1 ring-[#174A3A]'
                                        : 'bg-white dark:bg-[#232926] border border-[#E5E1D8] text-[#174A3A] hover:bg-[#E8F3EE]'
                                    } ${isSavingStudent ? 'opacity-60 cursor-not-allowed' : ''}`}
                                    title="Mark Present"
                                  >
                                    {isSavingStudent && targetMutation === 'PRESENT' ? (
                                      <RefreshCw className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <span>{isPresent ? 'P ✓' : 'P'}</span>
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isSavingStudent}
                                    onClick={() => handleQuickToggleStudent(st.studentId, 'ABSENT')}
                                    className={`min-w-[32px] h-7 px-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer inline-flex items-center justify-center space-x-0.5 ${
                                      isAbsent
                                        ? 'bg-[#D97757] text-white shadow-2xs ring-1 ring-[#D97757]'
                                        : 'bg-white dark:bg-[#232926] border border-[#E5E1D8] text-[#D97757] hover:bg-[#FFF5F2]'
                                    } ${isSavingStudent ? 'opacity-60 cursor-not-allowed' : ''}`}
                                    title="Mark Absent"
                                  >
                                    {isSavingStudent && targetMutation === 'ABSENT' ? (
                                      <RefreshCw className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <span>{isAbsent ? 'A ✓' : 'A'}</span>
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isSavingStudent}
                                    onClick={() => handleQuickToggleStudent(st.studentId, 'LATE')}
                                    className={`min-w-[32px] h-7 px-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer inline-flex items-center justify-center space-x-0.5 ${
                                      isLate
                                        ? 'bg-[#8C6D1F] text-white shadow-2xs ring-1 ring-[#8C6D1F]'
                                        : 'bg-white dark:bg-[#232926] border border-[#E5E1D8] text-[#8C6D1F] hover:bg-[#FFF9E6]'
                                    } ${isSavingStudent ? 'opacity-60 cursor-not-allowed' : ''}`}
                                    title="Mark Late"
                                  >
                                    {isSavingStudent && targetMutation === 'LATE' ? (
                                      <RefreshCw className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <span>{isLate ? 'L ✓' : 'L'}</span>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOverrideStudent(st);
                                      setOverrideNewStatus(st.status === 'PRESENT' ? 'ABSENT' : 'PRESENT');
                                      setOverrideModalOpen(true);
                                    }}
                                    className="p-1 rounded-lg border border-[#E5E1D8] dark:border-[#2C3330] hover:bg-[#FAF9F5] text-[#73716B] cursor-pointer"
                                    title="Audit Correction"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-12 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-[#E8F3EE] dark:bg-[#1A332B] text-[#174A3A] dark:text-[#74D5A4] mx-auto flex items-center justify-center">
                <Calendar className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-black text-[#252525] dark:text-white uppercase tracking-wider">
                  No Active Lecture Attendance Session
                </h3>
                <p className="text-xs text-[#73716B] dark:text-[#9DA39F] max-w-md mx-auto mt-1">
                  Select an assigned subject from the list above or launch a new session to begin taking live classroom attendance.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSessionSetupOpen(true)}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Take Attendance Now</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          VIEW MODE 2: ATTENDANCE SESSIONS HISTORY
          ======================================================== */}
      {viewMode === 'HISTORY' && (
        <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E1D8] dark:border-[#2C3330]">
            <div>
              <h3 className="text-sm font-black text-[#252525] dark:text-white uppercase tracking-wider">
                My Attendance Sessions
              </h3>
              <p className="text-xs text-[#73716B] dark:text-[#9DA39F]">
                Complete history of completed and past lecture sessions.
              </p>
            </div>

            {/* Filter selectors */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={historySubjectFilter}
                onChange={(e) => setHistorySubjectFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] font-semibold"
              >
                <option value="">All Subjects</option>
                {authorizedSubjects.map((s) => (
                  <option key={s.assignmentId} value={s.subjectId}>
                    {s.subjectCode} - {s.subjectName}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={loadHistorySessions}
                className="p-1.5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] hover:bg-[#FAF9F5] cursor-pointer"
                title="Refresh History"
              >
                <RefreshCw className={`w-4 h-4 text-[#73716B] ${loadingHistory ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {loadingHistory ? (
            <div className="py-12 text-center">
              <LoadingSpinner size="md" />
              <div className="text-xs text-[#73716B] mt-2">Loading attendance session records...</div>
            </div>
          ) : historySessions.length === 0 ? (
            <div className="py-12 text-center text-[#73716B] dark:text-[#9DA39F] text-xs">
              No past lecture attendance sessions found matching filter criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {historySessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => handleOpenHistoryDetail(session.id)}
                  className="p-5 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] hover:border-[#174A3A] transition-all cursor-pointer flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <span className="font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-[#232926] text-[#174A3A] dark:text-[#74D5A4] border border-[#E5E1D8]">
                        Lecture {session.lectureNumber || '—'}
                      </span>
                      <span className="font-semibold text-[#73716B]">
                        {session.sessionDate}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-[#252525] dark:text-white leading-snug">
                      {session.subjectName}
                    </h4>
                    <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-0.5">
                      Div {session.divisionName} · {session.room || 'Room 204'} · {session.sessionSlot}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E5E1D8]/60 dark:border-[#2C3330] flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] text-[#73716B] block uppercase font-bold">Turnout</span>
                      <span className="font-mono font-bold text-[#174A3A] dark:text-[#74D5A4]">
                        {session.presentCount || 0} / {session.totalStudents || 30}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-[#73716B] block uppercase font-bold">Attendance %</span>
                      <span className="font-mono font-bold text-sm text-[#252525] dark:text-white">
                        {session.attendancePercentage != null ? `${session.attendancePercentage}%` : '85%'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          MODAL: SESSION SETUP (Lecture Number, Room, Slot, Radar)
          ======================================================== */}
      {sessionSetupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
              <div className="flex items-center space-x-2">
                <Play className="w-5 h-5 text-[#174A3A] dark:text-[#74D5A4]" />
                <h3 className="text-sm font-black text-[#252525] dark:text-white uppercase tracking-wider">
                  Start Lecture Attendance
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSessionSetupOpen(false)}
                className="text-[#73716B] hover:text-[#252525] text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleStartLiveSession} className="space-y-4 text-xs">
              {/* Step 1: Course / Subject Selection */}
              <div>
                <label className="font-bold text-[#73716B] uppercase block mb-1">
                  Teaching Subject & Division
                </label>
                <select
                  value={setupSubjectId}
                  onChange={(e) => setSetupSubjectId(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] font-semibold text-xs"
                >
                  <option value="">Select Teaching Subject...</option>
                  {authorizedSubjects.map((s) => (
                    <option key={s.assignmentId} value={s.subjectId}>
                      {s.subjectCode} - {s.subjectName} (Div {s.divisionName}, Sem {s.semesterNumber})
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 2: Lecture Number & Room */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-[#73716B] uppercase">
                      Lecture Number
                    </label>
                    <span className="text-[10px] text-[#174A3A] font-bold">
                      {fetchingNextNum ? 'Checking...' : `Suggested: Lec ${suggestedLectureNumber}`}
                    </span>
                  </div>
                  <input
                    type="number"
                    min={1}
                    max={150}
                    required
                    value={setupLectureNumber}
                    onChange={(e) => setSetupLectureNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#73716B] uppercase block mb-1">
                    Room / Classroom
                  </label>
                  <input
                    type="text"
                    required
                    value={setupRoom}
                    onChange={(e) => setSetupRoom(e.target.value)}
                    placeholder="e.g. Room 204 or Lab 2"
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] font-semibold"
                  />
                  {/* Preset Pills */}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {roomPresets.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSetupRoom(r)}
                        className="px-2 py-0.5 rounded text-[10px] bg-gray-100 dark:bg-gray-800 text-[#73716B] hover:bg-[#E8F3EE] hover:text-[#174A3A] cursor-pointer"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Step 3: Date & Time Slot */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-[#73716B] uppercase block mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={setupDate}
                    onChange={(e) => setSetupDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#73716B] uppercase block mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={setupStartTime}
                    onChange={(e) => setSetupStartTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#73716B] uppercase block mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    required
                    value={setupEndTime}
                    onChange={(e) => setSetupEndTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] font-semibold"
                  />
                </div>
              </div>

              {/* Step 4: Attendance Method */}
              <div>
                <label className="font-bold text-[#73716B] uppercase block mb-1">
                  Attendance Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSetupMethod('LIVE_CLASSROOM')}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      setupMethod === 'LIVE_CLASSROOM'
                        ? 'bg-[#E8F3EE] dark:bg-[#1A332B] border-[#174A3A] text-[#174A3A] dark:text-[#74D5A4] font-bold'
                        : 'border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B]'
                    }`}
                  >
                    <div className="flex items-center space-x-1.5 font-bold mb-1">
                      <Users className="w-3.5 h-3.5" />
                      <span>Classroom Mode</span>
                    </div>
                    <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F]">
                      Direct instructor roll call and student session PIN check-in.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSetupMethod('RADAR_GPS')}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      setupMethod === 'RADAR_GPS'
                        ? 'bg-[#E8F3EE] dark:bg-[#1A332B] border-[#174A3A] text-[#174A3A] dark:text-[#74D5A4] font-bold'
                        : 'border-[#E5E1D8] dark:border-[#2C3330] text-[#73716B]'
                    }`}
                  >
                    <div className="flex items-center space-x-1.5 font-bold mb-1">
                      <Radio className="w-3.5 h-3.5" />
                      <span>Radar / GPS Geofence</span>
                    </div>
                    <p className="text-[10px] text-[#73716B] dark:text-[#9DA39F]">
                      Students verify physical presence inside designated attendance radius.
                    </p>
                  </button>
                </div>
              </div>

              {/* Radar Geofence Settings */}
              {setupMethod === 'RADAR_GPS' && (
                <div className="p-3.5 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] border border-[#E5E1D8] dark:border-[#2C3330] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[11px] text-[#252525] dark:text-white uppercase flex items-center space-x-1">
                      <MapPin className="w-3.5 h-3.5 text-[#D97757]" />
                      <span>Classroom Location & Radius</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleDetectLocation}
                      disabled={detectingGps}
                      className="text-[11px] font-bold text-[#174A3A] dark:text-[#74D5A4] hover:underline cursor-pointer flex items-center space-x-1"
                    >
                      <Compass className={`w-3 h-3 ${detectingGps ? 'animate-spin' : ''}`} />
                      <span>{detectingGps ? 'Detecting...' : 'Detect Device GPS'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-[#73716B] block">Latitude</span>
                      <input
                        type="number"
                        step="0.0001"
                        value={setupLatitude}
                        onChange={(e) => setSetupLatitude(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E1D8] bg-white dark:bg-[#1C201E] font-mono text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-[#73716B] block">Longitude</span>
                      <input
                        type="number"
                        step="0.0001"
                        value={setupLongitude}
                        onChange={(e) => setSetupLongitude(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E1D8] bg-white dark:bg-[#1C201E] font-mono text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] text-[#73716B] block mb-1">Attendance Radius</span>
                    <div className="grid grid-cols-4 gap-2">
                      {[25, 50, 75, 100].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setSetupRadiusMeters(r)}
                          className={`py-1.5 rounded-lg border text-xs font-bold transition-all ${
                            setupRadiusMeters === r
                              ? 'bg-[#174A3A] text-white border-[#174A3A]'
                              : 'bg-white dark:bg-[#1C201E] border-[#E5E1D8] text-[#73716B]'
                          }`}
                        >
                          {r} m
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="font-bold text-[#73716B] uppercase block mb-1">
                  Optional Topic / Notes
                </label>
                <input
                  type="text"
                  value={setupNotes}
                  onChange={(e) => setSetupNotes(e.target.value)}
                  placeholder="e.g. Unit 3 - Tree Traversal Algorithms"
                  className="w-full px-3 py-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] font-semibold"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:space-x-2 pt-3 border-t border-[#E5E1D8] dark:border-[#2C3330]">
                <button
                  type="button"
                  onClick={() => setSessionSetupOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#E5E1D8] text-xs font-bold text-[#73716B] cursor-pointer min-h-[40px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={startingSession}
                  className="px-5 py-2.5 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-bold shadow-xs cursor-pointer flex items-center justify-center space-x-1.5 min-h-[40px]"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{startingSession ? 'Initiating Session...' : 'Start Session'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: HISTORY SESSION STUDENT DRILLDOWN
          ======================================================== */}
      {historyDetailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
              <div>
                <h3 className="text-sm font-bold text-[#252525] dark:text-white uppercase tracking-wider">
                  Session Attendance Roster
                </h3>
                {selectedHistorySession && (
                  <p className="text-xs text-[#73716B]">
                    {selectedHistorySession.subjectName} · Lecture {selectedHistorySession.lectureNumber || 1} · {selectedHistorySession.sessionDate}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setHistoryDetailModalOpen(false)}
                className="text-[#73716B] font-bold text-xs"
              >
                ✕
              </button>
            </div>

            {loadingHistoryDetail ? (
              <div className="py-12 text-center">
                <LoadingSpinner size="md" />
              </div>
            ) : selectedHistorySession ? (
              <div className="space-y-4">
                <div className="grid grid-cols-4 gap-2 text-xs">
                  <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E5E1D8]">
                    <span className="text-[10px] text-[#73716B] block uppercase font-bold">Total</span>
                    <span className="text-lg font-black">{selectedHistorySession.totalStudents}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#E8F3EE] border border-[#74D5A4]">
                    <span className="text-[10px] text-[#174A3A] block uppercase font-bold">Present</span>
                    <span className="text-lg font-black text-[#174A3A]">{selectedHistorySession.presentCount}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF0F0] border border-[#D97757]">
                    <span className="text-[10px] text-[#D97757] block uppercase font-bold">Absent</span>
                    <span className="text-lg font-black text-[#D97757]">{selectedHistorySession.absentCount}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E5E1D8]">
                    <span className="text-[10px] text-[#73716B] block uppercase font-bold">Turnout</span>
                    <span className="text-lg font-black text-[#174A3A]">{selectedHistorySession.attendancePercentage}%</span>
                  </div>
                </div>

                <div className="border border-[#E5E1D8] rounded-xl overflow-hidden max-w-full">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FAF9F5] text-[#73716B] text-[10px] uppercase font-bold border-b border-[#E5E1D8]">
                        <tr>
                          <th className="px-3 py-2">#</th>
                          <th className="px-3 py-2">Roll No</th>
                          <th className="px-3 py-2">Student Name</th>
                          <th className="px-3 py-2">Status</th>
                          <th className="px-3 py-2">Method</th>
                          <th className="px-3 py-2">Marked At</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E1D8]">
                        {(selectedHistorySession.students || []).map((st, i) => (
                          <tr key={st.studentId}>
                            <td className="px-3 py-2 font-mono text-[11px] text-[#73716B]">{i + 1}</td>
                            <td className="px-3 py-2 font-mono font-bold whitespace-nowrap">{st.rollNumber}</td>
                            <td className="px-3 py-2 font-bold">{st.studentName}</td>
                            <td className="px-3 py-2">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                                st.status === 'PRESENT'
                                  ? 'bg-[#E8F3EE] text-[#174A3A]'
                                  : 'bg-[#FFF5F2] text-[#D97757]'
                              }`}>
                                {st.status}
                              </span>
                            </td>
                            <td className="px-3 py-2 font-mono text-[11px] text-[#73716B] whitespace-nowrap">{st.method || 'Classroom'}</td>
                            <td className="px-3 py-2 font-mono text-[11px] text-[#73716B] whitespace-nowrap">
                              {st.recordedAt ? new Date(st.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: MANUAL AUDIT CORRECTION
          ======================================================== */}
      {overrideModalOpen && overrideStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E1D8] dark:border-[#2C3330]">
              <div className="flex items-center space-x-2">
                <Edit3 className="w-4 h-4 text-[#174A3A] dark:text-[#74D5A4]" />
                <h3 className="text-sm font-bold text-[#252525] dark:text-white">
                  Audit Attendance Correction
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOverrideModalOpen(false)}
                className="text-[#73716B] text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF9F5] dark:bg-[#151817] text-xs space-y-1">
              <div className="font-bold text-[#252525] dark:text-white">
                {overrideStudent.studentName}
              </div>
              <div className="text-[11px] text-[#73716B] font-mono">
                Roll Number: {overrideStudent.rollNumber} • Current Status: {overrideStudent.status}
              </div>
            </div>

            <form onSubmit={handleSubmitOverride} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-[#73716B] uppercase block mb-1">
                  New Status
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['PRESENT', 'LATE', 'ABSENT'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOverrideNewStatus(st)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        overrideNewStatus === st
                          ? 'bg-[#174A3A] text-white border-[#174A3A]'
                          : 'bg-[#FAF9F5] dark:bg-[#151817] border-[#E5E1D8] text-[#73716B]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-[#73716B] uppercase block mb-1">
                  Reason for Correction (Audited)
                </label>
                <textarea
                  rows={2}
                  required
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="e.g. Attended in-person, device location permission issue."
                  className="w-full px-3 py-2 rounded-xl border border-[#E5E1D8] dark:border-[#2C3330] bg-[#FAF9F5] dark:bg-[#151817] text-xs font-semibold"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-[#E5E1D8] dark:border-[#2C3330]">
                <button
                  type="button"
                  onClick={() => setOverrideModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E5E1D8] text-xs font-bold text-[#73716B] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingOverride}
                  className="px-4 py-2 rounded-xl bg-[#174A3A] hover:bg-[#1E5846] text-white text-xs font-bold shadow-xs cursor-pointer flex items-center space-x-1.5"
                >
                  <span>{submittingOverride ? 'Saving...' : 'Save Correction'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
