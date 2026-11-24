import apiClient from './axiosClient';

export const syllabusApi = {
  /**
   * Fetch syllabus summaries with optional filters.
   * @param {Object} params - { courseId, semesterId, category, search }
   */
  getSyllabusSummaries: async (params = {}) => {
    const res = await apiClient.get('/syllabus', { params });
    return res.data;
  },

  /**
   * Fetch detailed syllabus by syllabus ID.
   * @param {number|string} id
   */
  getSyllabusById: async (id) => {
    const res = await apiClient.get(`/syllabus/${id}`);
    return res.data;
  },

  /**
   * Fetch detailed syllabus by subject ID.
   * Returns empty status="NOT_ADDED" object if no syllabus is created yet.
   * @param {number|string} subjectId
   */
  getSyllabusBySubjectId: async (subjectId) => {
    const res = await apiClient.get(`/syllabus/subject/${subjectId}`);
    return res.data;
  },

  /**
   * Create a new syllabus (ADMIN only).
   * @param {Object} payload - SyllabusCreateUpdateDTO
   */
  createSyllabus: async (payload) => {
    const res = await apiClient.post('/syllabus', payload);
    return res.data;
  },

  /**
   * Update an existing syllabus (ADMIN only).
   * @param {number|string} id
   * @param {Object} payload - SyllabusCreateUpdateDTO
   */
  updateSyllabus: async (id, payload) => {
    const res = await apiClient.put(`/syllabus/${id}`, payload);
    return res.data;
  },

  /**
   * Delete a syllabus (ADMIN only).
   * @param {number|string} id
   */
  deleteSyllabus: async (id) => {
    const res = await apiClient.delete(`/syllabus/${id}`);
    return res.data;
  },
};

export default syllabusApi;
