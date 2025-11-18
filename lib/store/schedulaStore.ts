import { create } from 'zustand';
import { api } from '../axios';

type inputSchedula = { jobs: { tasks: number[][]; jobId: number }[] };

export type outputSchedula = {
  status: string;
  objective: number;
  machines: {
    machine_id: number;
    tasks: {
      job: number;
      task_index: number;
      start: number;
      end: number;
      duration: number;
    }[];
  }[];
};

type SCheduleState = {
  schedula?: outputSchedula;
  jobs?: number[];
  machines?: number[];
  loading: boolean;
  error: string | null;
  getSchedula: (i: inputSchedula) => Promise<void>;
};

export const useSchedula = create<SCheduleState>((set, get) => ({
  schedula: undefined,
  loading: false,
  error: null,
  getSchedula: async (i) => {
    try {
      set({ loading: true, error: null });

      const res = await api.post(`/schedula`, i);
      set({ schedula: res.data });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || 'Failed to fetch machines',
      });
    } finally {
      set({ loading: false });
    }
  },
}));
