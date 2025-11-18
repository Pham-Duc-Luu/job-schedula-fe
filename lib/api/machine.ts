// src/services/machineService.ts
import { faker } from '@faker-js/faker';
import { api } from '../axios';

export interface MachineRequest {
  name: string;
  description?: string;
  type?: string;
  manual_url?: string;
  vendor?: string;
  note?: string;
}

export interface MachineResponse {
  id: number;
  name: string;
  description: string;
  companyId: number;
  type?: string;
  code: string;
  manual_url?: string;
  vendor?: string;
  note?: string;
}

/**
 * Create a machine for a specific company
 */
export const createMachine = async (
  companyId: number,
  machine: MachineRequest
): Promise<MachineResponse> => {
  const { data } = await api.post(`/machines/company/${companyId}`, machine);
  return data;
};

export const getMachine = async (
  companyId: number
): Promise<MachineResponse[]> => {
  const { data } = await api.get(`/machines/company/${companyId}`);
  return data;
};

export function generateMockMachine(): MachineRequest {
  return {
    name: faker.commerce.productName(), // Random machine name
    description: faker.commerce.productDescription(), // Short description
    type: faker.helpers.arrayElement([
      'CNC',
      'Lathe',
      '3D Printer',
      'Welder',
      'Assembler',
      'Conveyor',
    ]),
    manual_url: faker.internet.url(), // Random URL
    vendor: faker.company.name(), // Random vendor
    note: faker.lorem.sentence(), // Random note
  };
}
