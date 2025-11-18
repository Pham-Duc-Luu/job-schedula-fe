import { faker } from '@faker-js/faker';
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface Machine {
  id: number;
  code: string;
  name?: string | null;
  description?: string | null;
  type?: string | null;
}

type MachineStore = {
  machines: Machine[];
  addMachine: (machine: Omit<Machine, 'id'>) => void;
  updateMachine: (id: number, data: Partial<Machine>) => void;
  deleteMachine: (id: number) => void;
  generateMockMachines: (count?: number) => void;
};

export const machineTypes = [
  'Cutter',
  'Driller',
  'Assembler',
  'Welder',
  'Painter',
];

export const useMachineStore = create<MachineStore>()(
  devtools(
    (set, get) => ({
      machines: [],

      addMachine: (machine) => {
        const newMachine: Machine = {
          id: faker.number.int({ min: 1000, max: 9999 }),
          ...machine,
        };
        set((state) => ({ machines: [...state.machines, newMachine] }));
      },

      updateMachine: (id, data) => {
        set((state) => ({
          machines: state.machines.map((m) =>
            m.id === id ? { ...m, ...data } : m
          ),
        }));
      },

      deleteMachine: (id) => {
        set((state) => ({
          machines: state.machines.filter((m) => m.id !== id),
        }));
      },

      generateMockMachines: (count = 10) => {
        const mockMachines: Machine[] = Array.from({ length: count }).map(
          () => ({
            id: faker.number.int({ min: 1000, max: 9999 }),
            code: faker.string.alphanumeric(6).toUpperCase(),
            name: faker.commerce.productName(),
            type: faker.helpers.arrayElement(machineTypes),
            description: faker.commerce.productDescription(),
          })
        );

        set({ machines: mockMachines });
      },
    }),
    { name: 'MachineStore' }
  )
);
