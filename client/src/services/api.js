import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const TOKEN_KEY = 'phishguard_token';

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);
export const setStoredToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
};
export const clearStoredToken = () => localStorage.removeItem(TOKEN_KEY);

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      const requestUrl = error.config?.url || '';
      const isAuthAttempt = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');
      if (!isAuthAttempt && getStoredToken()) {
        clearStoredToken();
        window.dispatchEvent(new Event('auth:expired'));
      }
    }
    return Promise.reject(error);
  }
);

export const extractApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ECONNABORTED') return 'Request timed out. Please verify the server is running.';
  if (!error.response) return 'Cannot reach the API server. Make sure the backend is running on port 5000.';
  return fallback;
};

export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  updateProfile: (payload) => api.put('/auth/profile', payload),
  changePassword: (payload) => api.put('/auth/change-password', payload),
};

export const urlAPI = {
  analyze: (url) => api.post('/urls/analyze', { url }),
  list: (params) => api.get('/urls', { params }),
  getById: (id) => api.get(`/urls/${id}`),
  remove: (id) => api.delete(`/urls/${id}`),
};

export const emailAPI = {
  analyze: (payload) => api.post('/emails/analyze', payload),
  list: (params) => api.get('/emails', { params }),
  getById: (id) => api.get(`/emails/${id}`),
  remove: (id) => api.delete(`/emails/${id}`),
};

export const quizAPI = {
  getQuestions: () => api.get('/quiz/questions'),
  checkAnswer: (payload) => api.post('/quiz/check-answer', payload),
  submit: (payload) => api.post('/quiz/submit', payload),
  getResults: () => api.get('/quiz/results'),
};

export const dashboardAPI = {
  getSummary: () => api.get('/dashboard/summary'),
};

export const historyAPI = {
  getAll: (params) => api.get('/history', { params }),
  remove: (type, id) => api.delete(`/history/${type}/${id}`),
};

export default api;
