import axios from 'axios';
import { useAuthStore } from '../store/authStore';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000,
});

// Attach the admin JWT when present.
api.interceptors.request.use((config) => {
  const { token } = useAuthStore.getState();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Expired session → logout (only for authenticated requests).
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401 && err.config?.headers?.Authorization) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(err);
  }
);
