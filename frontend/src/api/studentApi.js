import apiClient from './axiosClient';

export const studentApi = {
  // Student Self-Service Endpoints
  getMyProfile: async () => {
    const res = await apiClient.get('/students/me');
    return res.data;
  },

  updateMyProfile: async (payload) => {
    const res = await apiClient.put('/students/me', payload);
    return res.data;
  },

  deleteMyProfile: async () => {
    const res = await apiClient.delete('/students/me');
    return res.data;
  },

  // Directory & Administration Endpoints
  getStudentById: async (id) => {
    const res = await apiClient.get(`/students/${id}`);
    return res.data;
  },

  registerStudent: async (payload) => {
    const res = await apiClient.post('/students', payload);
    return res.data;
  },

  updateStudent: async (id, payload) => {
    const res = await apiClient.put(`/students/${id}`, payload);
    return res.data;
  },

  updateStudentByFaculty: async (id, payload) => {
    const res = await apiClient.patch(`/students/${id}/faculty`, payload);
    return res.data;
  },

  searchStudents: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')
    );
    const res = await apiClient.get('/students', { params: cleanParams });
    return res.data;
  },

  getAllStudents: async (params = {}) => {
    return studentApi.searchStudents(params);
  },
};

export default studentApi;
