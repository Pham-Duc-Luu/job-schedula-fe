// src/stores/adminStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AdminResponse } from '../admin-api/api/admin';

interface AdminStore {
  lastCreatedAdmin: AdminResponse | null;
  setLastCreatedAdmin: (admin: AdminResponse) => void;
}

export const useAdminStore = create<AdminStore>()(
  persist(
    (set) => ({
      lastCreatedAdmin: null,
      setLastCreatedAdmin: (admin) => set({ lastCreatedAdmin: admin }),
    }),
    {
      name: 'admin-storage', // key in localStorage
      partialize: (state) => ({ lastCreatedAdmin: state.lastCreatedAdmin }), // persist only this field
    }
  )
);
