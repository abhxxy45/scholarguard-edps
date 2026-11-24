import apiClient from './axiosClient';

export const academicApi = {
  getAllDepartments: async () => {
    const res = await apiClient.get('/academic/departments');
    return res.data;
  },

  getCoursesByDepartment: async (deptId) => {
    const res = await apiClient.get(`/academic/departments/${deptId}/courses`);
    return res.data;
  },

  getSemestersByCourse: async (courseId) => {
    const res = await apiClient.get(`/academic/courses/${courseId}/semesters`);
    return res.data;
  },

  getAllSemesters: async () => {
    const res = await apiClient.get('/academic/semesters');
    return res.data;
  },

  getDivisionsBySemester: async (semesterId) => {
    const res = await apiClient.get(`/academic/semesters/${semesterId}/divisions`);
    return res.data;
  },

  getFullStructure: async () => {
    const res = await apiClient.get('/academic/structure');
    return res.data;
  },
};

export default academicApi;
