// src/services/factoryService.ts
import { faker } from '@faker-js/faker';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'react-toastify';
import { adminApi as api, factoryeManagerApi } from '../../axios';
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
export const useGetFactories = (companyId: number) => {
  return useQuery({
    queryKey: ['factories', companyId],
    queryFn: async () => {
      try {
        return await getFactories(companyId);
      } catch (err: AxiosError) {
        if (err?.response?.data?.detail) {
          toast.error(`Có lỗi: ${err.response.data.detail}`);
        } else {
          toast.error('Đã có lỗi xảy ra!');
        }
        throw err;
      }
    },
    enabled: !!companyId,
  });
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

export const useFactoriesQuery = (companyId: number) => {
  return useQuery({
    queryKey: ['factories', companyId],
    queryFn: () => getFactories(companyId),
    enabled: !!companyId, // chỉ chạy khi companyId > 0
  });
};
export const STATUS_OPTIONS = [
  { key: 'pending', label: 'Đang chờ duyệt', color: 'warning' },
  { key: 'approved', label: 'Đã phê duyệt', color: 'success' },
  { key: 'rejected', label: 'Từ chối', color: 'danger' },
  { key: 'cancelled', label: 'Đã hủy', color: 'default' },
] as const;

export const getFactoryDetail = async (
  factoryId: number,
  companyId: number
): Promise<
  FactoryResponse & {
    machines: (MachineResponse & {
      status: (typeof STATUS_OPTIONS)[number]['key'];
    })[];
  }
> => {
  const { data } = await api.get(
    `/factories/company/${companyId}/factory/${factoryId}`
  );
  return data;
};

export const RequestMachines = async (
  machineIdList: number[],
  { factoryId, companyId }: { factoryId: number; companyId: number }
) => {
  const { data } = await factoryeManagerApi.post(
    `/${companyId}/factory/${factoryId}/request_machines`,
    {
      machineIds: machineIdList,
    }
  );
  return data;
};
