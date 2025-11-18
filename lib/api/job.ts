import { faker } from '@faker-js/faker';
import { api } from '../axios';

export interface OperatorTask {
  machineId: number;
  opDuration: number;
}

export interface CreateOperatorTask {
  name: string;
  description?: string;
  listOperatorTask?: OperatorTask[];
  factoryId: number;
}

export const createJobInFactory = async (request: CreateOperatorTask) => {
  const { data } = await api.post(`/jobs/`, request); // thêm request
  return data;
};

export const getJobInFactory = async (
  factory_id: number
): Promise<(CreateOperatorTask & { id: number })[]> => {
  const { data } = await api.get(`/jobs/admin/factory/${factory_id}/jobs`);
  return data;
};

export const genMocJob = (factoryId: number): CreateOperatorTask => {
  return {
    name: faker.company.name(),
    description: faker.lorem.lines(5),
    factoryId,
  };
};
