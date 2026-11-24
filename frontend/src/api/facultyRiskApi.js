import axiosClient from './axiosClient';

const facultyRiskApi = {
  getRiskRoster: async (divisionId) => {
    const params = divisionId ? { divisionId } : {};
    const res = await axiosClient.get('/faculty/risk/students', { params });
    return res.data;
  }
};

export { facultyRiskApi };
export default facultyRiskApi;
