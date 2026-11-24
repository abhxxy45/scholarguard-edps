import axiosClient from './axiosClient';

const predictionApi = {
  // Trigger ML prediction for student
  predictStudentRisk: async (studentId) => {
    const res = await axiosClient.post(`/predictions/student/${studentId}`);
    return res.data;
  },

  // Get latest prediction for student
  getLatestPrediction: async (studentId) => {
    const res = await axiosClient.get(`/predictions/student/${studentId}/latest`);
    return res.data;
  },

  // Get prediction history for student
  getPredictionHistory: async (studentId) => {
    const res = await axiosClient.get(`/predictions/student/${studentId}`);
    return res.data;
  },

  // Student get own latest prediction
  getMyLatestPrediction: async () => {
    const res = await axiosClient.get('/predictions/me');
    return res.data;
  },

  // Student get own prediction history
  getMyPredictionHistory: async () => {
    const res = await axiosClient.get('/predictions/me/history');
    return res.data;
  },

  // Get extracted features for student
  getStudentFeatures: async (studentId) => {
    const res = await axiosClient.get(`/predictions/student/${studentId}/features`);
    return res.data;
  },

  // Admin/Faculty get system-wide prediction history
  getAllRecentPredictions: async () => {
    const res = await axiosClient.get('/predictions/history');
    return res.data;
  }
};

export default predictionApi;
