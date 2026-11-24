import axiosClient from './axiosClient';

const interventionApi = {
  createIntervention: async (data) => {
    const res = await axiosClient.post('/interventions', data);
    return res.data;
  },

  getInterventionById: async (id) => {
    const res = await axiosClient.get(`/interventions/${id}`);
    return res.data;
  },

  updateIntervention: async (id, data) => {
    const res = await axiosClient.put(`/interventions/${id}`, data);
    return res.data;
  },

  updateProgress: async (id, data) => {
    const res = await axiosClient.patch(`/interventions/${id}/progress`, data);
    return res.data;
  },

  getAllInterventions: async () => {
    const res = await axiosClient.get('/interventions');
    return res.data;
  },

  getMyFacultyInterventions: async () => {
    const res = await axiosClient.get('/interventions/faculty/my');
    return res.data;
  },

  getInterventionsByStudent: async (studentId) => {
    const res = await axiosClient.get(`/interventions/student/${studentId}`);
    return res.data;
  },

  getMyStudentInterventions: async () => {
    const res = await axiosClient.get('/interventions/my');
    return res.data;
  }
};

export { interventionApi };
export default interventionApi;
