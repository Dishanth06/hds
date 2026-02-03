import axios from 'axios';

// Create a single axios instance
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request Interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Only access localStorage on the client side
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor
apiClient.interceptors.response.use(
  (response) => {
    // Return the full response so we can access headers if needed, 
    // or you can return response.data if you prefer that pattern.
    // Standard axios pattern is to return 'response'.
    return response;
  },
  (error) => {
    // Standardize error objects
    const message = error.response?.data?.message || error.message || 'Something went wrong';

    // Optional: Global error logging or notification could go here
    console.error('API Error:', message);

    // Reject with a standardized error object or just the original error
    // Attaching the custom message to the error object for easier access in UI
    error.customMessage = message;

    return Promise.reject(error);
  }
);

export default apiClient;
