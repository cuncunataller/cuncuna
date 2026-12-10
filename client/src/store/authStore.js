import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Admin session, persisted in localStorage.
export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSession: ({ token, user }) => set({ token, user }),
      setUser: (user) => set({ user }),
      logout: () => set({ token: null, user: null }),
    }),
    { name: 'cuncuna-admin-auth' }
  )
);
