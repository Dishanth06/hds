import apiClient from '@/lib/apiClient';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

// Authentication Services
export const authService = {
  login: async (credentials) => {
    // credentials: { email, password }
    const response = await apiClient.post('/api/auth/login', credentials);
    return response.data;
  },
  register: async (userData) => {
    const response = await apiClient.post('/api/auth/signup', userData);
    return response.data;
  },
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },
  getCurrentUser: () => {
    if (typeof window !== 'undefined') {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    }
    return null;
  },
};

// Patient Services
export const patientService = {
  getProfile: async () => {
    const response = await apiClient.get(process.env.NEXT_PUBLIC_PATIENT_PROFILE_API || '/patient/profile');
    return response.data;
  },
  getAppointments: async () => {
    const response = await apiClient.get(process.env.NEXT_PUBLIC_PATIENT_APPOINTMENTS_API || '/patient/appointments');
    return response.data;
  },
  // Add other patient methods here
};

// Doctor Services
export const doctorService = {
  getAppointments: async () => {
    const response = await apiClient.get(process.env.NEXT_PUBLIC_DOCTOR_APPOINTMENTS_API || '/appointments/doctor');
    return response.data;
  },
  // Add other doctor methods here
};

// Export the client itself if direct access is needed (rarely)
export { apiClient };

// Generic helpers for backward compatibility and simple requests
export const apiGet = async (url, params = {}) => {
  const response = await apiClient.get(url, { params });
  return response.data;
};

export const apiPost = async (url, data, config = {}) => {
  const response = await apiClient.post(url, data, config);
  return response.data;
};

export const apiPut = async (url, data, config = {}) => {
  const response = await apiClient.put(url, data, config);
  return response.data;
};

export const apiDelete = async (url, config = {}) => {
  const response = await apiClient.delete(url, config);
  return response.data;
};
