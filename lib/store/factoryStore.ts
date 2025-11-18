import { faker } from '@faker-js/faker';
import { create } from 'zustand';
import { Machine } from './machineStore';

export interface Job {
  id: number;
  name: string;
  jobIndex?: number;
  projectId: number;
  description?: string | null;
  color?: string | null;
  operationListJson: { machineId: number; processingTime: number }[];
}

export type Factory = {
  id: string;
  name: string;
  location: string;
  managerId: string; // ID tham chiếu Employee
  machines: Machine[]; // danh sách ID máy
  jobIds: Job[]; // danh sách ID Job
};

type FactoryStore = {
  factories: Factory[];
  addFactory: (data: Omit<Factory, 'id'>) => void;
  updateFactory: (id: string, data: Partial<Factory>) => void;
  deleteFactory: (id: string) => void;
  generateMockFactories: (
    count?: number,
    employeeIds?: string[],
    machinePool?: Machine[]
  ) => void;
};

export const useFactoryStore = create<FactoryStore>()((set, get) => ({
  factories: [],

  addFactory: (data) => {
    const newFactory: Factory = { id: faker.string.uuid(), ...data };
    set((state) => ({ factories: [...state.factories, newFactory] }));
  },

  updateFactory: (id, data) => {
    set((state) => ({
      factories: state.factories.map((f) =>
        f.id === id ? { ...f, ...data } : f
      ),
    }));
  },

  deleteFactory: (id) => {
    set((state) => ({
      factories: state.factories.filter((f) => f.id !== id),
    }));
  },

  generateMockFactories: (
    count = 5,
    employeeIds: string[] = [],
    machinePool: Machine[] = []
  ) => {
    const factories: Factory[] = Array.from({ length: count }).map(() => {
      // Chọn manager
      const managerId =
        employeeIds?.length > 0
          ? faker.helpers.arrayElement(employeeIds)
          : faker.string.uuid();

      // Chọn máy từ machinePool
      const machines = faker.helpers.arrayElements(
        machinePool,
        faker.number.int({ min: 1, max: 5 })
      );

      // Tạo job mock, liên kết với các máy
      const jobs: Job[] = Array.from({
        length: faker.number.int({ min: 1, max: 5 }),
      }).map(() => ({
        id: faker.number.int({ min: 1, max: 10000 }),
        name: faker.commerce.productName(),
        projectId: faker.number.int({ min: 1, max: 100 }),
        description: faker.commerce.productDescription(),
        color: faker.color.human(),
        operationListJson: machines.map((m) => ({
          machineId: m.id,
          processingTime: faker.number.int({ min: 1, max: 10 }),
        })),
      }));

      return {
        id: faker.string.uuid(),
        name: faker.company.name() + ' Factory',
        location: `${faker.location.city()}, ${faker.location.country()}`,
        managerId,
        machines: machines,
        jobIds: jobs,
      };
    });

    set({ factories });
  },
}));
