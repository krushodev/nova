import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getMe } from '@/features/auth/api/authApi';

import type { AuthState } from '@/features/auth/types';

type AuthPersistedState = Pick<AuthState, 'token' | 'isAuthenticated'>;

export const useAuthStore = create<AuthState>()(
  persist(
    (set): AuthState => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setToken: token => {
        localStorage.setItem('nova_token', token);
        set({ token, isAuthenticated: true });
      },

      setUser: user => set({ user }),

      logout: () => {
        localStorage.removeItem('nova_token');
        set({ user: null, token: null, isAuthenticated: false });
      },

      fetchUser: async () => {
        try {
          const user = await getMe();
          set({ user });
        } catch {
          set({ user: null, token: null, isAuthenticated: false });
          localStorage.removeItem('nova_token');
        }
      }
    }),
    {
      name: 'auth-storage', // Key en localStorage
      partialize: state => ({ token: state.token, isAuthenticated: state.isAuthenticated } satisfies AuthPersistedState)
    }
  )
);
