import apiClient from './axiosClient';

/**
 * Report API Service
 * Handles report types retrieval, JSON report preview, and OpenPDF export downloads.
 */
export const reportApi = {
  /**
   * Fetch all supported report types and their descriptions.
   */
  getReportTypes: async () => {
    const response = await apiClient.get('/reports/types');
    return response.data;
  },

  /**
   * Generate an interactive JSON report preview with KPI summary cards and data rows.
   * @param {Object} reportRequest - { reportType, studentId, departmentId, semesterId, startDate, endDate, riskLevel }
   */
  generatePreview: async (reportRequest) => {
    const response = await apiClient.post('/reports/preview', reportRequest);
    return response.data;
  },

  /**
   * Download generated report PDF as a file.
   * @param {Object} reportRequest - { reportType, studentId, departmentId, semesterId, startDate, endDate, riskLevel }
   */
  downloadPdf: async (reportRequest) => {
    const response = await apiClient.post('/reports/pdf', reportRequest, {
      responseType: 'blob',
    });

    // Create a blob URL and trigger the browser file download
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    
    // Construct descriptive filename
    const timestamp = new Date().toISOString().slice(0, 10);
    const typeClean = (reportRequest.reportType || 'REPORT').toLowerCase().replace(/_/g, '-');
    link.download = `EDPS-${typeClean}-${timestamp}.pdf`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
    return true;
  },

  /**
   * Fetch PDF blob for inline browser preview
   */
  getPdfBlob: async (reportRequest) => {
    const response = await apiClient.post('/reports/pdf', reportRequest, {
      responseType: 'blob',
    });
    return new Blob([response.data], { type: 'application/pdf' });
  }
};

export default reportApi;
