import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Applications
export const applicationAPI = {
  checkEligibility: (data: any) => api.post('/applications/check-eligibility', data),
  calculate: (data: { loanAmount: number; tenure: number }) =>
    api.post('/applications/calculate', data),
  apply: (formData: FormData) =>
    api.post('/applications/apply', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getMyApplications: () => api.get('/applications/my-applications'),
  getById: (id: string) => api.get(`/applications/${id}`),
};

// Dashboard
export const dashboardAPI = {
  getSales: () => api.get('/dashboard/sales'),
  getSanction: () => api.get('/dashboard/sanction'),
  sanctionAction: (id: string, data: { action: string; rejectionReason?: string }) =>
    api.patch(`/dashboard/sanction/${id}`, data),
  getDisbursement: () => api.get('/dashboard/disbursement'),
  disburse: (id: string) => api.patch(`/dashboard/disbursement/${id}`),
  getCollection: () => api.get('/dashboard/collection'),
  recordPayment: (id: string, data: any) =>
    api.post(`/dashboard/collection/${id}/payment`, data),
  getLoanPayments: (id: string) => api.get(`/dashboard/collection/${id}/payments`),
};

export default api;
