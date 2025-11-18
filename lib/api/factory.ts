// src/services/factoryService.ts
import { faker } from '@faker-js/faker';
import { api } from '../axios';
import { EmployeeResponse } from './employee';
import { MachineResponse } from './machine';

export interface FactoryRequest {
  name: string;
  description: string;
  locationId?: number;
  factoryManager?: number;
  machineIdList?: string[]; // CSV or JSON string of machine IDs
}

export interface FactoryResponse {
  id: number;
  name: string;
  description: string;
  locationId: number;
  factoryManager: number;
  machineIdList: string[];
  companyId: number;
  manager?: EmployeeResponse;
}

// Create a factory for a company
export const createFactory = async (
  companyId: number,
  factory: FactoryRequest
): Promise<FactoryResponse> => {
  const { data } = await api.post(`/factories/company/${companyId}`, factory);
  return data;
};

export const updateFactory = async (
  companyId: number,
  factory: FactoryRequest
): Promise<FactoryResponse> => {
  const { data } = await api.put(`/factories/${companyId}`, factory);
  return data;
};

export const getFactories = async (
  companyId: number
): Promise<FactoryResponse[]> => {
  const { data } = await api.get(`/factories/company/${companyId}`);
  return data;
};

export function genMockFactory(): FactoryRequest {
  return {
    name: faker.company.name(),
    description: faker.company.catchPhrase(),
  };
}

export interface MachineUpdateRequest {
  machineId: number;
  isActive: boolean;
}

export const updateFactoryMachines = (
  factoryId: number,
  machines: MachineUpdateRequest[]
) => {
  return api.put(`/factories/admin/factory/${factoryId}/machines`, machines);
};

export const getFactoryDetail = async (
  factoryId: number,
  companyId: number
): Promise<
  FactoryResponse & { machines: (MachineResponse & { isActive: boolean })[] }
> => {
  const { data } = await api.get(
    `/factories/company/${companyId}/factory/${factoryId}`
  );
  return data;
};
