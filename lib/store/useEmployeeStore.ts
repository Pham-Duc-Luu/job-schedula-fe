import { faker } from '@faker-js/faker';
import { create } from 'zustand';

export type Employee = {
  id: string;
  fullName: string;
  email: string;
  username: string;
  role: string;
  skills: string[];
};

type EmployeeStore = {
  employees: Employee[];
  addEmployee: (data: Omit<Employee, 'id'>) => void;
  updateEmployee: (id: string, data: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  generateMockEmployees: (count?: number) => void;
};

export const roleList = ['Admin', 'Manager', 'Staff'];
export const skillList = Array.from({
  length: faker.number.int({ min: 2, max: 5 }),
}).map(() => faker.hacker.noun());

export const useEmployeeStore = create<EmployeeStore>((set, get) => ({
  employees: [],

  addEmployee: (data) => {
    const newEmp: Employee = { id: faker.string.uuid(), ...data };
    set((state) => ({ employees: [...state.employees, newEmp] }));
  },

  updateEmployee: (id, data) => {
    set((state) => ({
      employees: state.employees.map((e) =>
        e.id === id ? { ...e, ...data } : e
      ),
    }));
  },

  deleteEmployee: (id) => {
    set((state) => ({
      employees: state.employees.filter((e) => e.id !== id),
    }));
  },

  generateMockEmployees: (count = 10) => {
    const mockEmps: Employee[] = Array.from({ length: count }).map(() => ({
      id: faker.string.uuid(),
      fullName: faker.person.fullName(),
      email: faker.internet.email(),
      username: faker.internet.displayName(),
      role: faker.helpers.arrayElement(roleList),

      skills: faker.helpers.arrayElements(skillList),
    }));
    set({ employees: mockEmps });
  },
}));
