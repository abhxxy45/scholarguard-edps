import axiosClient from './axiosClient';

const academicPerformanceApi = {
  // Attendance
  recordAttendance: async (data) => {
    const res = await axiosClient.post('/academic/attendance', data);
    return res.data;
  },
  updateAttendance: async (id, data) => {
    const res = await axiosClient.put(`/academic/attendance/${id}`, data);
    return res.data;
  },
  getAttendanceByStudent: async (studentId, semesterId) => {
    const params = semesterId ? { semesterId } : {};
    const res = await axiosClient.get(`/academic/attendance/student/${studentId}`, { params });
    return res.data;
  },

  // Assessments (Unit Tests, Internal Exams, Practicals, Assignments)
  recordAssessment: async (data) => {
    const res = await axiosClient.post('/academic/assessments', data);
    return res.data;
  },
  updateAssessment: async (id, data) => {
    const res = await axiosClient.put(`/academic/assessments/${id}`, data);
    return res.data;
  },
  getAssessmentsByStudent: async (studentId, type, semesterId) => {
    const params = {};
    if (type) params.type = type;
    if (semesterId) params.semesterId = semesterId;
    const res = await axiosClient.get(`/academic/assessments/student/${studentId}`, { params });
    return res.data;
  },

  // Semester Results
  recordSemesterResult: async (data) => {
    const res = await axiosClient.post('/academic/semester-results', data);
    return res.data;
  },
  updateSemesterResult: async (id, data) => {
    const res = await axiosClient.put(`/academic/semester-results/${id}`, data);
    return res.data;
  },
  getSemesterResultsByStudent: async (studentId) => {
    const res = await axiosClient.get(`/academic/semester-results/student/${studentId}`);
    return res.data;
  },

  // Backlog History
  recordBacklog: async (data) => {
    const res = await axiosClient.post('/academic/backlogs', data);
    return res.data;
  },
  updateBacklog: async (id, data) => {
    const res = await axiosClient.put(`/academic/backlogs/${id}`, data);
    return res.data;
  },
  getBacklogsByStudent: async (studentId, status) => {
    const params = status ? { status } : {};
    const res = await axiosClient.get(`/academic/backlogs/student/${studentId}`, { params });
    return res.data;
  },

  // Academic Progress Summary
  getAcademicProgress: async (studentId) => {
    const res = await axiosClient.get(`/academic/progress/student/${studentId}`);
    return res.data;
  },
  getMyAcademicProgress: async () => {
    const res = await axiosClient.get('/academic/progress/me');
    return res.data;
  },

  // Subjects
  getAllSubjects: async () => {
    const res = await axiosClient.get('/academic/subjects');
    return res.data;
  },
  getSubjectsBySemester: async (semesterId) => {
    const res = await axiosClient.get(`/academic/subjects/semester/${semesterId}`);
    return res.data;
  },
  createSubject: async (data) => {
    const res = await axiosClient.post('/academic/subjects', data);
    return res.data;
  }
};

export default academicPerformanceApi;
