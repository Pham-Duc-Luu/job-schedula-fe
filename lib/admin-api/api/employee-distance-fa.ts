import { adminApi } from '@/lib/axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'react-toastify';

interface DistanceEmToFa {
  factoryId: number;
  employeeId: number;
  distance_km: number;
  travel_time_hours: number;
}

export const upsertEmToFaDis = async ({
  companyId,
  factoryId,
  employeeId,
  travel_time_hours,
}: {
  companyId: number;
  factoryId: number;
  employeeId: number;
  travel_time_hours: number;
}) => {
  const { data } = await adminApi.post(
    `/company/${companyId}/employee-factory-distances/upsert`,
    {
      factoryId,
      employeeId,
      travel_time_hours,
    }
  );

  return data;
};

export const getEmToFaDis = async ({
  companyId,
  employeeId,
}: {
  companyId: number;
  employeeId: number;
}): Promise<DistanceEmToFa[]> => {
  const { data } = await adminApi.get(
    `employees/employees/${employeeId}/factory-distances?companyId=${companyId}`
  );

  return data;
};

export const getEmToFaDisInCompany = async ({
  companyId,
}: {
  companyId: number;
}): Promise<DistanceEmToFa[]> => {
  const { data } = await adminApi.get(
    `/company/${companyId}/employee-factory-distances`
  );

  return data;
};

export const useEmToFaDisInCompany = ({ companyId }: { companyId: number }) => {
  return useQuery<DistanceEmToFa[]>({
    queryKey: ['employee-factory-distances', 'company', companyId],
    queryFn: () =>
      getEmToFaDisInCompany({
        companyId,
      }),

    enabled: Boolean(companyId),
  });
};

export const useEmToFaDis = ({
  companyId,
  employeeId,
}: {
  companyId: number;
  employeeId: number;
}) => {
  return useQuery({
    queryKey: ['employee-factory-distances', companyId, employeeId],

    queryFn: () =>
      getEmToFaDis({
        companyId,
        employeeId,
      }),

    enabled: Boolean(companyId && employeeId),
  });
};
export const useUpsertEmToFaDis = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: upsertEmToFaDis,

    onSuccess: (_data, variables) => {
      toast.success('Cập nhập thành công!');

      queryClient.invalidateQueries({
        queryKey: [
          'employee-factory-distances',
          variables.companyId,
          variables.employeeId,
        ],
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
