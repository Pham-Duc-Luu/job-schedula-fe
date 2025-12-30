import { create } from 'zustand';
import { adminApi as api } from '../axios';

export interface Operation {
  jobId: number;
  description?: string;
  machineId: number;
  id: number;
  opIndex: number;
  processingTime: number;
}
export interface Job {
  id: number;
  name: string;
  jobIndex?: number;
  projectId: number;
  description?: string | null;
  color?: string | null;
  // operations?: Operation[];
  operationListJson: { machineId: number; processingTime: number }[];
}

interface JobStore {
  jobs: Job[];
  loading: boolean;
  error: string | null;
  fetchJobs: (projectId: number) => Promise<void>;
  addJob: (job: Omit<Job, 'id'>) => Promise<void>;
  deleteJob: (input: { projectId: number; jobId: number }) => Promise<void>;
}

export const useJobStore = create<JobStore>((set) => ({
  jobs: [],
  loading: false,
  error: null,
  fetchJobs: async (projectId) => {
    try {
      set({ loading: true, error: null });

      const res = await api.get(`/projects/${projectId}/jobs`);
      set({ jobs: res.data });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || 'Failed to fetch machines',
      });
    } finally {
      set({ loading: false });
    }
  },

  addJob: async (job) => {
    try {
      set({ loading: true, error: null });

      const res = await api.post('/jobs', job);
      set((state) => ({ jobs: [...state.jobs, res.data] }));
    } catch (err: any) {
      set({
        error: err.response?.data?.message || 'Failed to fetch machines',
      });
    } finally {
      set({ loading: false });
    }
  },

  deleteJob: async (params) => {
    try {
      set({ loading: true, error: null });

      await api.delete(`/projects/${params.projectId}/jobs/${params.jobId}`);
      set((state) => ({
        jobs: state.jobs.filter((j) => j.id !== Number(params.jobId)),
      }));
    } catch (err: any) {
      set({
        error: err.response?.data?.message || 'Failed to fetch machines',
      });
    } finally {
      set({ loading: false });
    }
    //     await axios.delete(`/jobs/${id}`);
    //     set((state) => ({ jobs: state.jobs.filter((j) => j.id !== id) }));
  },
}));
