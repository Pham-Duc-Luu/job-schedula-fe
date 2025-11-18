import { api } from '@/lib/axios';
import { create } from 'zustand';

type Project = {
  id: number;
  name: string;
  description?: string | null;
  createdAt: string;
  userId?: number | null;
};

type ProjectState = {
  projects: Project[];
  loading: boolean;
  error: string | null;
  fetchProjects: () => Promise<void>;
  createProject: (data: {
    name: string;
    description?: string;
  }) => Promise<void>;
  updateProject: (data: {
    id: number;
    name?: string;
    description?: string;
  }) => Promise<void>;
  deleteProject: (id: number) => Promise<void>;
};

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  loading: false,
  error: null,

  // ✅ Fetch all projects
  fetchProjects: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get<Project[]>('/projects');
      set({ projects: data, loading: false });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  // ✅ Create project
  createProject: async ({ name, description }) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post<Project>('/projects', {
        name,
        description,
      });
      set({ projects: [...get().projects, data], loading: false });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  // ✅ Update project
  updateProject: async ({ id, name, description }) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.patch<Project>('/projects', {
        id,
        name,
        description,
      });
      set({
        projects: get().projects.map((p) =>
          p.id === id ? { ...p, ...data } : p
        ),
        loading: false,
      });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  // ✅ Delete project
  deleteProject: async (id) => {
    set({ loading: true, error: null });
    try {
      await api.delete('/projects', { data: { id } });
      set({
        projects: get().projects.filter((p) => p.id !== id),
        loading: false,
      });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },
}));
