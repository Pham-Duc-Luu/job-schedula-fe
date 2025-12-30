import { handleMutationError } from '@/lib/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'react-toastify';
import z from 'zod';
import { adminApi as api } from '../../axios';
import { OutputJobInFactoryForSchedula } from './schedula';

export const FactoryStatus = [
  { key: 'draft', label: 'Nháp', color: 'default' },
  { key: 'processing', label: 'Đang xử lý', color: 'primary' },
  { key: 'pause', label: 'Tạm dừng', color: 'warning' },
  { key: 'finish', label: 'Hoàn thành', color: 'success' },
  { key: 'drop', label: 'Hủy', color: 'danger' },
] as const;

export const FactoryCycleSchema = z.object({
  description: z.string().optional(),
  name: z.string().trim().min(1),
  status: z.enum(FactoryStatus.map((i) => i.key)),
});

export type TypeFactoryCycleSchema = z.infer<typeof FactoryCycleSchema>;

export type TypeFactoryCycleResponse = {
  name: string;
  description: string;
  startTime: string;
  endTime: string;
  status: TypeFactoryCycleSchema['status'];
  id: number;
  factoryId: number;
  cycle_schedula: OutputJobInFactoryForSchedula['machines'];
};

export const getFactoryCycle = async (input: {
  companyId: number;
  factoryId: number;
}): Promise<TypeFactoryCycleResponse[]> => {
  const { data } = await api.get(
    `/company/${input.companyId}/factory/${input.factoryId}/cycle`
  );
  return data;
};

export const deleteFactoryCycle = async (input: {
  companyId: number;
  factoryId: number;
  cycleId: number;
}): Promise<TypeFactoryCycleResponse> => {
  const { data } = await api.delete(
    `/company/${input.companyId}/factory/${input.factoryId}/cycle/${input.cycleId}`
  );
  return data;
};

export const createFactoryCycle = async (input: {
  companyId: number;
  factoryId: number;
  data: {
    name: string;
    description?: string;
    status: TypeFactoryCycleSchema['status'];
  };
}): Promise<TypeFactoryCycleResponse> => {
  const { data } = await api.post(
    `/company/${input.companyId}/factory/${input.factoryId}/cycle`,
    input.data
  );
  return data;
};

export const useCreateFactoryCycle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createFactoryCycle,

    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['factoryCycle', variables.companyId, variables.factoryId],
      });
    },
    onError: (err) => {
      handleMutationError(err);
    },
  });
};

export const getFactoryCycleDetail = async (input: {
  companyId: number;
  factoryId: number;
  cycleId: number;
}): Promise<TypeFactoryCycleResponse> => {
  const { data } = await api.get(
    `/company/${input.companyId}/factory/${input.factoryId}/cycle/${input.cycleId}`
  );
  return data;
};

export const updateFactoryCycle = async (
  input: {
    companyId: number;
    factoryId: number;
    cycleId: number;
  },
  inputData: Partial<TypeFactoryCycleResponse>
): Promise<TypeFactoryCycleResponse[]> => {
  const { data } = await api.put(
    `/company/${input.companyId}/factory/${input.factoryId}/cycle/${input.cycleId}`,
    inputData
  );
  return data;
};
export const useDeleteFactoryCycleMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      params,
    }: {
      params: {
        companyId: number;
        factoryId: number;
        cycleId: number;
      };
    }) => deleteFactoryCycle(params),

    onSuccess: (data) => {
      toast.success('Xóa thành công!');

      // invalidate nếu bạn có query lấy cycle list hoặc detail
      queryClient.invalidateQueries({
        queryKey: ['factoryCycle'],
      });
    },

    onError: (err) => {
      handleMutationError(err);
    },
  });
};

export const updateSchedulaForJobInCycle = async (
  input: {
    companyId: number;
    factoryId: number;
    cycleId: number;
  },
  inputData: {
    items: {
      jobId: number;
      task_index: number;
      start: number;
      end: number;
    }[];
  }
) => {
  const { data } = await api.put(
    `/company/${input.companyId}/factory/${input.factoryId}/cycle/${input.cycleId}/job-ops/time`,
    inputData
  );
  return data;
};

export const useUpdateFactoryCycleMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      params,
      data,
    }: {
      params: {
        companyId: number;
        factoryId: number;
        cycleId: number;
      };
      data: Partial<TypeFactoryCycleResponse>;
    }) => updateFactoryCycle(params, data),

    onSuccess: (data) => {
      toast.success('Cập nhật chu kỳ thành công!');

      // invalidate nếu bạn có query lấy cycle list hoặc detail
      queryClient.invalidateQueries({
        queryKey: ['factoryCycle'],
      });
    },

    onError: () => {
      toast.error('Cập nhật chu kỳ thất bại!');
    },
  });
};

export const useUpdateScheduleForJobInCycle = ({
  companyId,
  factoryId,
  cycleId,
}: {
  companyId: number;
  factoryId: number;
  cycleId: number;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (inputData: {
      items: {
        jobId: number;
        task_index: number;
        start: number;
        end: number;
      }[];
    }) =>
      updateSchedulaForJobInCycle({ companyId, factoryId, cycleId }, inputData),

    onSuccess: () => {
      toast.success('Cập nhập thành công!');
      queryClient.invalidateQueries({
        queryKey: ['schedule-job-cycle', companyId, factoryId, cycleId],
      });
    },

    onError: (err: AxiosError<any>) => {
      if (err?.response?.data?.detail) {
        toast.error(`Có lỗi: ${err.response.data.detail}`);
      } else {
        toast.error('Đã có lỗi xảy ra!!');
      }
    },
  });
};
