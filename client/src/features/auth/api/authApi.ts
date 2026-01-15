import { apiClient } from '@/shared/api/client';
import type { AuthResponse, User } from '@/features/auth/types';

export const login = async (email: string, password: string) => {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', { email, password });
  return data;
};

export const register = async (email: string, password: string, name: string) => {
  const { data } = await apiClient.post<AuthResponse>('/auth/register', { email, password, name });
  return data;
};

export const getMe = async () => {
  const { data } = await apiClient.get<{ success: boolean; data: User }>('/auth/me');
  return data.data;
};

export const loginWithGoogle = () => {
  // Redirigir al backend para iniciar el flujo de OAuth
  window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:8080'}/api/auth/google`;
};
