import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Send HTTP-only auth cookie automatically
  headers: {
    'Content-Type': 'application/json',
  },
});

// Also attach Bearer token from localStorage when present (works smoothly across ports)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('Khareedo.com_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Helper to pull a clean human-readable error message from Axios responses
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
}

export default api;
