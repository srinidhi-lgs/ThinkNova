import axios from 'axios';
import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

/**
 * Standard enterprise-grade Axios instance configuration.
 * Resolves the API base URL from Vite environment configuration.
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL as string) || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request Interceptor: Attach headers or logs if necessary
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Infrastructure placeholder: Retrieve local storage token if available in future
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: standard payload un-wrapping and global error handling
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // Un-wrap standard API Response wrapper if necessary, or return full response
    return response;
  },
  (error) => {
    // Global Error Handling Infrastructure
    const status = error.response ? error.response.status : null;
    let message = error.response?.data?.message || error.message || 'An unexpected error occurred';

    // If validation error contains field details, append or extract them
    const errorData = error.response?.data?.data;
    if (errorData && typeof errorData === 'object') {
      const details = Object.entries(errorData)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(', ');
      if (details) {
        message = `${message} (${details})`;
      }
    }

    console.error(`[API Error] Status: ${status} | Message: ${message}`);

    // Standard interceptors: 401 Unauthorized token refresh placeholder
    if (status === 401) {
      console.warn('Unauthorized request - session expired or invalid credentials.');
    }

    return Promise.reject({
      status,
      message,
      data: error.response?.data?.data || null,
      originalError: error,
    });
  }
);

export default axiosInstance;
