import apiClient from './axiosClient';

/**
 * Admin Management API Service
 * Comprehensive CRUD for users, faculty, academic structure, audit logs, and system settings.
 */
export const adminApi = {
  // User Management
  getUsers: async (params = {}) => {
    const response = await apiClient.get('/admin/users', { params });
    return response.data;
  },

  updateUserStatus: async (userId, active) => {
    const response = await apiClient.put(`/admin/users/${userId}/status`, { active });
    return response.data;
  },

  createFaculty: async (facultyData) => {
    const response = await apiClient.post('/admin/faculty', facultyData);
    return response.data;
  },

  getAllFaculty: async () => {
    const response = await apiClient.get('/admin/faculty');
    return response.data;
  },

  updateFacultyAssignment: async (facultyId, data) => {
    const response = await apiClient.put(`/admin/faculty/${facultyId}/assignment`, data);
    return response.data;
  },

  getFacultyAssignmentsSummary: async () => {
    const response = await apiClient.get('/admin/faculty-assignments-summary');
    return response.data;
  },

  updateStudentStatus: async (studentId, status) => {
    const response = await apiClient.put(`/admin/students/${studentId}/status`, { status });
    return response.data;
  },

  // Academic Structure: Departments
  getDepartments: async () => {
    const response = await apiClient.get('/admin/departments');
    return response.data;
  },

  createDepartment: async (data) => {
    const response = await apiClient.post('/admin/departments', data);
    return response.data;
  },

  updateDepartment: async (id, data) => {
    const response = await apiClient.put(`/admin/departments/${id}`, data);
    return response.data;
  },

  deleteDepartment: async (id) => {
    const response = await apiClient.delete(`/admin/departments/${id}`);
    return response.data;
  },

  // Academic Structure: Courses
  getCourses: async (departmentId = null) => {
    const params = departmentId ? { departmentId } : {};
    const response = await apiClient.get('/admin/courses', { params });
    return response.data;
  },

  createCourse: async (data) => {
    const response = await apiClient.post('/admin/courses', data);
    return response.data;
  },

  updateCourse: async (id, data) => {
    const response = await apiClient.put(`/admin/courses/${id}`, data);
    return response.data;
  },

  deleteCourse: async (id) => {
    const response = await apiClient.delete(`/admin/courses/${id}`);
    return response.data;
  },

  // Academic Structure: Semesters
  getSemesters: async (courseId = null) => {
    const params = courseId ? { courseId } : {};
    const response = await apiClient.get('/admin/semesters', { params });
    return response.data;
  },

  createSemester: async (data) => {
    const response = await apiClient.post('/admin/semesters', data);
    return response.data;
  },

  updateSemester: async (id, data) => {
    const response = await apiClient.put(`/admin/semesters/${id}`, data);
    return response.data;
  },

  deleteSemester: async (id) => {
    const response = await apiClient.delete(`/admin/semesters/${id}`);
    return response.data;
  },

  // Academic Structure: Divisions
  getDivisions: async (semesterId = null) => {
    const params = semesterId ? { semesterId } : {};
    const response = await apiClient.get('/admin/divisions', { params });
    return response.data;
  },

  createDivision: async (data) => {
    const response = await apiClient.post('/admin/divisions', data);
    return response.data;
  },

  updateDivision: async (id, data) => {
    const response = await apiClient.put(`/admin/divisions/${id}`, data);
    return response.data;
  },

  deleteDivision: async (id) => {
    const response = await apiClient.delete(`/admin/divisions/${id}`);
    return response.data;
  },

  // Academic Structure: Subjects / Curriculum Courses
  getSubjects: async (semesterId = null) => {
    const url = semesterId ? `/academic/subjects/semester/${semesterId}` : '/academic/subjects';
    const response = await apiClient.get(url);
    return response.data;
  },

  // System Activity / Audit Logs
  getAuditLogs: async (limit = 100) => {
    const response = await apiClient.get('/admin/audit-logs', { params: { limit } });
    return response.data;
  },

  // System Settings
  getSettings: async () => {
    const response = await apiClient.get('/admin/settings');
    return response.data;
  },

  updateSettings: async (settings) => {
    const response = await apiClient.put('/admin/settings', settings);
    return response.data;
  }
};

export default adminApi;
