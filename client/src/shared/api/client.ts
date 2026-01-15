import axios from 'axios';
import { useAuthStore } from '@/features/auth/store/useAuthStore';

export const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});

apiClient.interceptors.request.use(
  config => {
    const stateStr = localStorage.getItem('auth-storage');
    let tokenFromStore = null;

    if (stateStr) {
      try {
        const parsed = JSON.parse(stateStr);
        tokenFromStore = parsed.state?.token;
      } catch (e) {
        console.error('Error parsing auth storage', e);
      }
    }

    if (tokenFromStore) {
      config.headers.Authorization = `Bearer ${tokenFromStore}`;
    }

    return config;
  },
  error => Promise.reject(error)
);

apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);
