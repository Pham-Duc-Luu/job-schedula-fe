import { AxiosError } from 'axios';
import { employeApi } from '../axios';

export interface BlockedTime {
  id: number;
  employee_id: number;
  job_duration: number;
  expected_weekday: number;
  title: string;
  description: string;
  start_hour: number;
}

export const createEmployeeBlockedTime = async ({
  data,
  employee_id,
}: {
  employee_id: number;
  data: Partial<BlockedTime>;
}) => {
  const res = await employeApi.post(`/${employee_id}/block-time/request`, data);
  return res.data;
};

export const getEmployeeBlockedTimes = async ({
  employee_id,
}: {
  employee_id: number;
}): Promise<BlockedTime[]> => {
  const res = await employeApi.get(`/${employee_id}/block-time`);
  return res.data;
};

export const useUpdateEmployeeBlockedTime = (employee_id: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      blockedTimeId,
      data,
    }: {
      blockedTimeId: number;
      data: Partial<
        Pick<
          BlockedTime,
          | 'job_duration'
          | 'expected_weekday'
          | 'title'
          | 'start_hour'
          | 'description'
        >
      >;
    }) =>
      updateEmployeeBlockedTimes({
        employee_id,
        blockedTimeId,
        data,
      }),

    onSuccess: () => {
      // refresh list sau khi update
      queryClient.invalidateQueries({
        queryKey: ['employee-block-time', employee_id],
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

export const updateEmployeeBlockedTimes = async ({
  employee_id,
  blockedTimeId,
  data,
}: {
  employee_id: number;
  blockedTimeId: number;
  data: Partial<
    Pick<
      BlockedTime,
      | 'job_duration'
      | 'expected_weekday'
      | 'title'
      | 'start_hour'
      | 'description'
    >
  >;
}): Promise<BlockedTime[]> => {
  const res = await employeApi.put(
    `/${employee_id}/block-time/${blockedTimeId}`,
    data
  );
  return res.data;
};

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';

export const useEmployeeBlockedTimes = (employee_id: number) => {
  return useQuery({
    queryKey: ['employee-block-time', employee_id],
    queryFn: () => getEmployeeBlockedTimes({ employee_id }),
    enabled: !!employee_id, // chỉ gọi API khi có id
  });
};
export const useCreateEmployeeBlockedTime = (employee_id: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<BlockedTime>) =>
      createEmployeeBlockedTime({ employee_id, data }),

    onSuccess: () => {
      toast.success('Cập nhập thành công');
      // Làm mới danh sách blocked time
      queryClient.invalidateQueries({
        queryKey: ['employee-block-time', employee_id],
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
