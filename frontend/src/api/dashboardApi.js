import axiosClient from './axiosClient';

const dashboardApi = {
  getAdminDashboard: async () => {
    const res = await axiosClient.get('/dashboard/admin');
    return res.data;
  },

  getFacultyDashboard: async (divisionId) => {
    const params = divisionId ? { divisionId } : {};
    const res = await axiosClient.get('/dashboard/faculty', { params });
    return res.data;
  },

  getStudentDashboard: async () => {
    const res = await axiosClient.get('/dashboard/student/me');
    return res.data;
  }
};

export { dashboardApi };
export default dashboardApi;
