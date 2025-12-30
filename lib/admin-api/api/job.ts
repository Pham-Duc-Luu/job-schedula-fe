import { handleMutationError } from '@/lib/utils';
import { faker } from '@faker-js/faker';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { adminApi as api } from '../../axios';
import { MachineResponse } from './machine';

export interface OperatorTask {
  machineId: number;
  opDuration: number;
}

export interface CreateOperatorTask {
  name: string;
  description?: string;
  factoryCycleId: number;
}

export const createJobInFactoryCycle = async (
  {
    companyId,
    factoryCycleId,
    factoryId,
  }: {
    companyId: number;
    factoryId: number;
    factoryCycleId: number;
  },
  request: CreateOperatorTask
) => {
  const { data } = await api.post(
    `/company/${companyId}/factory/${factoryId}/cycle/${factoryCycleId}/job/`,
    request
  ); // thêm request
  return data;
};

export const getJobInFactoryCycle = async ({
  companyId,
  factoryCycleId,
  factoryId,
}: {
  companyId: number;
  factoryId: number;
  factoryCycleId: number;
}): Promise<
  (CreateOperatorTask & { id: number; job_ops: OperateInJob[] })[]
> => {
  const { data } = await api.get(
    `/company/${companyId}/factory/${factoryId}/cycle/${factoryCycleId}/job/`
  );
  return data;
};

export const updateTaskInJob = async (
  {
    companyId,
    factoryCycleId,
    factoryId,
    jobId,
  }: {
    companyId: number;
    factoryId: number;
    factoryCycleId: number;
    jobId: number;
  },
  listOperatorTask: OperatorTask[]
): Promise<(CreateOperatorTask & { id: number })[]> => {
  const { data } = await api.put(
    `/company/${companyId}/factory/${factoryId}/cycle/${factoryCycleId}/job/${jobId}`,
    {
      listOperatorTask,
    }
  );
  return data;
};

export const deleteJobInFactoryCycle = async ({
  companyId,
  factoryCycleId,
  factoryId,
  jobId,
}: {
  companyId: number;
  factoryId: number;
  factoryCycleId: number;
  jobId: number;
}): Promise<void> => {
  const { data } = await api.delete(
    `/company/${companyId}/factory/${factoryId}/cycle/${factoryCycleId}/job/${jobId}`
  );
  return data;
};

export const genMocJob = (factoryId: number): CreateOperatorTask => {
  return {
    name: faker.company.name(),
    description: faker.lorem.lines(5),
    factoryCycleId: factoryId,
  };
};

export interface OperateInJob {
  id: number;
  duration: number;
  machineId: number;
  jobId: number;
  start: number;
  end: number;
  machine: MachineResponse;
  machineCode: string;
  task_index: number;
}

export const getOpInJob = async ({
  companyId,
  factoryCycleId,
  factoryId,
  jobId,
}: {
  companyId: number;
  factoryId: number;
  factoryCycleId: number;
  jobId: number;
}): Promise<OperateInJob[]> => {
  const { data } = await api.get(
    `/company/${companyId}/factory/${factoryId}/cycle/${factoryCycleId}/job/${jobId}/search`
  );
  return data;
};

export const updateOpInJob = async ({
  companyId,
  factoryCycleId,
  factoryId,
  jobId,
  jobOpId,
  data,
}: {
  companyId: number;
  factoryId: number;
  factoryCycleId: number;
  jobId: number;
  jobOpId: number;
  data: Pick<OperateInJob, 'duration' | 'machineId'>;
}): Promise<OperateInJob[]> => {
  const { data: res } = await api.put(
    `/company/${companyId}/factory/${factoryId}/cycle/${factoryCycleId}/job/${jobId}/${jobOpId}`,
    data
  );
  return res;
};

export const createOpInJob = async ({
  companyId,
  factoryCycleId,
  factoryId,
  jobId,
  data,
}: {
  companyId: number;
  factoryId: number;
  factoryCycleId: number;
  jobId: number;
  data: Pick<OperateInJob, 'duration' | 'machineId'>;
}): Promise<OperateInJob[]> => {
  const { data: res } = await api.post(
    `/company/${companyId}/factory/${factoryId}/cycle/${factoryCycleId}/job/${jobId}/`,
    data
  );
  return res;
};

export const swapOpsInJob = async ({
  companyId,
  factoryCycleId,
  factoryId,
  jobId,
  op_1_id,
  op_2_id,
}: {
  companyId: number;
  factoryId: number;
  factoryCycleId: number;
  jobId: number;
  op_1_id: number;
  op_2_id: number;
}): Promise<OperateInJob[]> => {
  const { data: res } = await api.post(
    `/company/${companyId}/factory/${factoryId}/cycle/${factoryCycleId}/job/${jobId}/swap/${op_1_id}/${op_2_id}`
  );
  return res;
};

export const deleteOp = async ({
  companyId,
  factoryCycleId,
  factoryId,
  jobId,
  jobOpId,
}: {
  companyId: number;
  factoryId: number;
  factoryCycleId: number;
  jobId: number;
  jobOpId: number;
}): Promise<OperateInJob[]> => {
  const { data: res } = await api.delete(
    `/company/${companyId}/factory/${factoryId}/cycle/${factoryCycleId}/job/${jobId}/${jobOpId}`
  );
  return res;
};

type GetOpInJobParams = {
  companyId: number;
  factoryId: number;
  factoryCycleId: number;
  jobId: number;
};

export const useOpInJob = (params: GetOpInJobParams) => {
  return useQuery({
    queryKey: [
      'op-in-job',
      params.companyId,
      params.factoryId,
      params.factoryCycleId,
      params.jobId,
    ],
    queryFn: () => getOpInJob(params),
    enabled:
      !!params.companyId &&
      !!params.factoryId &&
      !!params.factoryCycleId &&
      !!params.jobId,
  });
};

export const useUpdateOpInJob = ({
  companyId,
  factoryId,
  factoryCycleId,
  jobId,
}: {
  companyId: number;
  factoryId: number;
  factoryCycleId: number;
  jobId: number;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      jobOpId,
      data,
    }: {
      jobOpId: number;
      data: Pick<OperateInJob, 'duration' | 'machineId'>;
    }) =>
      updateOpInJob({
        companyId,
        factoryId,
        factoryCycleId,
        jobId,
        jobOpId,
        data,
      }),

    onSuccess: () => {
      toast.success('Cập nhập thành công!');
      queryClient.invalidateQueries({
        queryKey: ['op-in-job', companyId, factoryId, factoryCycleId, jobId],
      });
    },

    onError: handleMutationError,
  });
};

export const useCreateOpInJob = ({
  companyId,
  factoryId,
  factoryCycleId,
  jobId,
}: {
  companyId: number;
  factoryId: number;
  factoryCycleId: number;
  jobId: number;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      data,
    }: {
      data: Pick<OperateInJob, 'duration' | 'machineId'>;
    }) =>
      createOpInJob({
        companyId,
        factoryId,
        factoryCycleId,
        jobId,
        data,
      }),

    onSuccess: () => {
      toast.success('Cập nhập thành công!');
      queryClient.invalidateQueries({
        queryKey: ['op-in-job', companyId, factoryId, factoryCycleId, jobId],
      });
    },

    onError: handleMutationError,
  });
};

export const useSwapOpsInJob = ({
  companyId,
  factoryId,
  factoryCycleId,
  jobId,
}: {
  companyId: number;
  factoryId: number;
  factoryCycleId: number;
  jobId: number;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ op_1_id, op_2_id }: { op_1_id: number; op_2_id: number }) =>
      swapOpsInJob({
        companyId,
        factoryId,
        factoryCycleId,
        jobId,
        op_1_id,
        op_2_id,
      }),

    onSuccess: () => {
      toast.success('Cập nhập thành công!');
      queryClient.invalidateQueries({
        queryKey: ['op-in-job', companyId, factoryId, factoryCycleId, jobId],
      });
    },

    onError: handleMutationError,
  });
};

export const useDeleteOpInJob = ({
  companyId,
  factoryId,
  factoryCycleId,
  jobId,
}: {
  companyId: number;
  factoryId: number;
  factoryCycleId: number;
  jobId: number;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ jobOpId }: { jobOpId: number }) =>
      deleteOp({
        companyId,
        factoryId,
        factoryCycleId,
        jobId,
        jobOpId,
      }),

    onSuccess: () => {
      toast.success('Cập nhập thành công!');
      queryClient.invalidateQueries({
        queryKey: ['op-in-job', companyId, factoryId, factoryCycleId, jobId],
      });
    },

    onError: handleMutationError,
  });
};
