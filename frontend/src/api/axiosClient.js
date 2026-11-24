import axios from 'axios';

/**
 * Pre-configured Axios instance for EDPS REST API communication.
 * Base URL is set dynamically at runtime via ServerConfigContext.
 * Falls back to VITE_API_BASE_URL or '/api' for development/proxy.
 */
const getInitialBaseURL = () => {
  return import.meta.env.VITE_API_BASE_URL || '/api';
};

const apiClient = axios.create({
  baseURL: getInitialBaseURL(),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

let pendingRequests = 0;
let isUpdatingBaseURL = false;

export const setAPIBaseURL = (newBaseURL) => {
  if (apiClient.defaults.baseURL === newBaseURL) return;
  isUpdatingBaseURL = true;
  apiClient.defaults.baseURL = newBaseURL;
  isUpdatingBaseURL = false;
};

export const getAPIBaseURL = () => apiClient.defaults.baseURL;

export const getPendingRequestCount = () => pendingRequests;

// Request interceptor: Attach JWT Bearer token if present in localStorage
apiClient.interceptors.request.use(
  (config) => {
    pendingRequests++;
    const token = localStorage.getItem('edps_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    pendingRequests = Math.max(0, pendingRequests - 1);
    return Promise.reject(error);
  }
);

// Response interceptor: Intercept 401 Unauthorized for session expiration
apiClient.interceptors.response.use(
  (response) => {
    pendingRequests = Math.max(0, pendingRequests - 1);
    return response;
  },
  (error) => {
    pendingRequests = Math.max(0, pendingRequests - 1);
    const status = error?.response?.status;
    if (status === 401) {
      const isAuthLoginEndpoint = error?.config?.url?.includes('/login');
      if (!isAuthLoginEndpoint) {
        localStorage.removeItem('edps_token');
        localStorage.removeItem('edps_user');
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
