// src/services/machineService.ts
import { faker } from '@faker-js/faker';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'react-toastify';
import { adminApi as api, machineManagerApi } from '../../axios';
import { FactoryResponse, STATUS_OPTIONS } from './factory';

export interface MachineRequest {
  name: string;
  description?: string;
  type?: string;
  manual_url?: string;
  vendor?: string;
  note?: string;
}

export interface Machine_in_factory {
  status: (typeof STATUS_OPTIONS)[number]['key'];
  managerComment: string;
  factory: Partial<FactoryResponse>;
  createdAt: string;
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
  machine_in_factories?: Machine_in_factory[];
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

export const getMachines = async (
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

export const managerGetMachineDetail = async (
  company_id: number,
  machine_id: number
): Promise<MachineResponse> => {
  const { data } = await machineManagerApi.get(
    `/${machine_id}/company/${company_id}`
  );
  return data;
};

export const managerResolveMachineReq = async (
  machine_id: number,
  factory_id: number,
  status: Machine_in_factory['status']
): Promise<MachineResponse> => {
  const { data } = await machineManagerApi.patch(
    `/${machine_id}/factory/${factory_id}/resolve/${status}`
  );
  return data;
};

export const useResolveMachineRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: Parameters<typeof managerResolveMachineReq>) =>
      managerResolveMachineReq(...input),
    onSuccess: () => {
      toast.success('Cập nhập thành công!');
      queryClient.invalidateQueries({
        queryKey: ['machine-detail'],
      });
    },
    onError: (err: AxiosError) => {
      if (err?.response?.data?.detail) {
        toast.error(`Có lỗi: ${err?.response?.data?.detail}`);
      } else {
        toast.error('Đã có lỗi xảy ra!!');
      }
    },
  });
};
