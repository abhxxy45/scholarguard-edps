import apiClient from './axiosClient';

export const attendanceApi = {
  // Faculty authorized subjects
  getFacultyAuthorizedSubjects: async () => {
    const response = await apiClient.get('/attendance/faculty/authorized-subjects');
    return response.data;
  },

  // Faculty teaching subjects with stats
  getMyTeachingSubjects: async () => {
    const response = await apiClient.get('/attendance/faculty/my-subjects');
    return response.data;
  },

  // ==========================================
  // LIVE CLASSROOM & RADAR / GPS SESSIONS
  // ==========================================

  // Start live classroom session
  startLiveSession: async (sessionData) => {
    const response = await apiClient.post('/attendance/sessions/live', sessionData);
    return response.data;
  },

  // Get live session details (roster, live metrics)
  getLiveSessionDetails: async (sessionId) => {
    const response = await apiClient.get(`/attendance/sessions/live/${sessionId}`);
    return response.data;
  },

  // Get active session for student or faculty
  getActiveSession: async () => {
    const response = await apiClient.get('/attendance/sessions/active');
    return response.data;
  },

  // Student verify location via Radar/GPS
  verifyStudentLocation: async (sessionId, locationData) => {
    const response = await apiClient.post(`/attendance/sessions/live/${sessionId}/verify-location`, locationData);
    return response.data;
  },

  // Student mark live classroom attendance
  markLiveAttendance: async (sessionId, sessionCode = null) => {
    const params = sessionCode ? { sessionCode } : {};
    const response = await apiClient.post(`/attendance/sessions/live/${sessionId}/mark-live`, null, { params });
    return response.data;
  },

  // Faculty end live session
  endLiveSession: async (sessionId) => {
    const response = await apiClient.post(`/attendance/sessions/live/${sessionId}/end`);
    return response.data;
  },

  // Faculty pause or resume live session
  pauseOrResumeLiveSession: async (sessionId) => {
    const response = await apiClient.post(`/attendance/sessions/live/${sessionId}/pause`);
    return response.data;
  },

  // Faculty manual override with audit reason
  manualAttendanceOverride: async (sessionId, overrideData) => {
    const response = await apiClient.post(`/attendance/sessions/live/${sessionId}/manual-override`, overrideData);
    return response.data;
  },

  // Faculty mark single student attendance immediately
  markStudentAttendance: async (sessionId, studentId, status, reason = 'Faculty marked attendance') => {
    try {
      const response = await apiClient.post(`/attendance/sessions/live/${sessionId}/mark-student`, {
        studentId,
        attendanceSessionId: sessionId,
        status,
        reason
      });
      return response.data;
    } catch (err) {
      // Fallback to manual-override route
      const fallback = await apiClient.post(`/attendance/sessions/live/${sessionId}/manual-override`, {
        studentId,
        status,
        reason
      });
      return fallback.data;
    }
  },

  // Auto-suggest next lecture number
  getNextLectureNumber: async (subjectId, divisionId) => {
    const response = await apiClient.get('/attendance/faculty/next-lecture-number', {
      params: { subjectId, divisionId }
    });
    return response.data;
  },

  // Faculty bulk mark all present / absent
  bulkMarkLiveSession: async (sessionId, status = 'PRESENT') => {
    const response = await apiClient.post(`/attendance/sessions/live/${sessionId}/bulk-mark`, { status });
    return response.data;
  },

  // Faculty batch save attendance updates
  saveAttendanceBatch: async (sessionId, studentUpdates) => {
    const response = await apiClient.post(`/attendance/sessions/live/${sessionId}/save`, studentUpdates);
    return response.data;
  },

  // Faculty session history
  getFacultyAttendanceHistory: async (params = {}) => {
    const response = await apiClient.get('/attendance/faculty/history', { params });
    return response.data;
  },

  // ==========================================
  // CLASSROOM ATTENDANCE QUERIES & BATCH
  // ==========================================

  // Sessions for a class
  getSessions: async (divisionId, subjectId, date, sessionSlot = 'Session 1') => {
    const response = await apiClient.get('/attendance/sessions', {
      params: { divisionId, subjectId, date, sessionSlot }
    });
    return response.data;
  },

  // Check if session exists
  checkSessionExists: async (divisionId, subjectId, date, sessionSlot = 'Session 1') => {
    const response = await apiClient.get('/attendance/sessions/check', {
      params: { divisionId, subjectId, date, sessionSlot }
    });
    return response.data;
  },

  // Record batch session attendance (Faculty only)
  recordSessionBatch: async (batchData) => {
    const response = await apiClient.post('/attendance/sessions/batch', batchData);
    return response.data;
  },

  // Student attendance summary (by student ID)
  getStudentAttendanceSummary: async (studentId) => {
    const response = await apiClient.get(`/attendance/student/${studentId}`);
    return response.data;
  },

  // Authenticated student's own attendance summary
  getMyAttendance: async () => {
    const response = await apiClient.get('/attendance/my-attendance');
    return response.data;
  },

  // Admin view-only overview
  getAdminOverview: async (divisionId, subjectId = null, date = null) => {
    const params = { divisionId };
    if (subjectId) params.subjectId = subjectId;
    if (date) params.date = date;
    const response = await apiClient.get('/attendance/admin/overview', { params });
    return response.data;
  },

  // ==========================================
  // ADMIN FACULTY SUBJECT ASSIGNMENTS
  // ==========================================

  getAllFacultySubjectAssignments: async (params = {}) => {
    const response = await apiClient.get('/admin/faculty-subject-assignments', { params });
    return response.data;
  },

  getAllFacultyAssignments: async (params = {}) => {
    const response = await apiClient.get('/admin/faculty-subject-assignments', { params });
    return response.data;
  },

  createFacultySubjectAssignment: async (data) => {
    const response = await apiClient.post('/admin/faculty-subject-assignments', data);
    return response.data;
  },

  updateFacultySubjectAssignment: async (id, data) => {
    const response = await apiClient.put(`/admin/faculty-subject-assignments/${id}`, data);
    return response.data;
  },

  deleteFacultySubjectAssignment: async (id) => {
    const response = await apiClient.delete(`/admin/faculty-subject-assignments/${id}`);
    return response.data;
  }
};

export default attendanceApi;
