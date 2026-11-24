import axiosClient from './axiosClient';

const recommendationApi = {
  getRecommendationsByStudent: async (studentId) => {
    const res = await axiosClient.get(`/recommendations/student/${studentId}`);
    return res.data;
  },

  getMyRecommendations: async () => {
    const res = await axiosClient.get('/recommendations/my');
    return res.data;
  },

  generateRecommendations: async (studentId) => {
    const res = await axiosClient.post(`/recommendations/generate/${studentId}`);
    return res.data;
  },

  updateRecommendationStatus: async (id, status) => {
    const res = await axiosClient.patch(`/recommendations/${id}/status`, { status });
    return res.data;
  }
};

export { recommendationApi };
export default recommendationApi;
