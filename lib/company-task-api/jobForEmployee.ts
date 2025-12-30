import { fakerVI } from '@faker-js/faker';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'react-toastify';
import { FactoryResponse } from '../admin-api/api/factory';
import { companyTaskManagerApi, unAuthApi } from '../axios';
import { normalizeSchedulaEmployee } from '../utils';

export const WEEKDAY_MAP_VI = [
  { key: 0, label: 'Thứ Hai' },
  { key: 1, label: 'Thứ Ba' },
  { key: 2, label: 'Thứ Tư' },
  { key: 3, label: 'Thứ Năm' },
  { key: 4, label: 'Thứ Sáu' },
  // { value: 5, label: 'Thứ Bảy' },
  // { value: 6, label: 'Chủ Nhật' },
];

export interface TaskForEmployee {
  duration: number;
  name: string;
  skillNeeded: string;
  description: string;
  expected_weekday: number;
  start_hour: number;
  end_hour: number;
  scheduled_weekday: number;
  employeeId: number;
  factoryId: number;
  factory: Pick<FactoryResponse, 'id' | 'name' | 'description'>;
}
export interface TaskForEmployeeDto extends TaskForEmployee {
  id: number;
}
export const createTaskForEmployee = async (
  companyId: number,
  data: TaskForEmployee
) => {
  const res = await companyTaskManagerApi.post(`/${companyId}`, data);
  return res.data;
};

export const updateTaskForEmployee = async (
  companyId: number,
  jobId: number,
  data: Partial<
    Pick<
      TaskForEmployee,
      | 'duration'
      | 'name'
      | 'skillNeeded'
      | 'description'
      | 'expected_weekday'
      // | 'expected_date'
      // | 'shipment_date'
      | 'factoryId'
    >
  >
) => {
  const res = await companyTaskManagerApi.put(
    `/${companyId}/jobs/${jobId}`,
    data
  );
  return res.data;
};

export const getJobJson = async (companyId: number) => {
  const res = await companyTaskManagerApi.get(
    `/companies/${companyId}/job-json`
  );
  return res.data;
};

export const useJobJson = (companyId: number) => {
  return useQuery({
    queryKey: ['job-json', companyId],

    queryFn: () => getJobJson(companyId),

    enabled: Boolean(companyId),
  });
};
export interface SchedulaJob {
  job_id: string;
  location_id: string;
  start: string;
  end: string;
}

export interface SchedulaEmployeeResult {
  status: string;
  data: {
    employee_id: string;
    jobs: SchedulaJob[];
    blocked_times: [];
  }[];
}

const WEEKDAY_MAP: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

export const genSchedulaForEm = async (data) => {
  const res = await unAuthApi.post<SchedulaEmployeeResult>(
    '/schedula/schedula-for-employee',
    {
      payload: data,
    }
  );

  return res.data.data.map((raw) => {
    return normalizeSchedulaEmployee(raw);
  });
};

export const useGenSchedulaForEmployee = () => {
  return useMutation({
    mutationFn: genSchedulaForEm,

    onSuccess: () => {
      toast.success('Tạo lịch cho nhân viên thành công');
    },

    onError: () => {
      toast.error('Tạo lịch thất bại');
    },
  });
};

export const getAllTaskForEmployee = async (
  companyId: number
): Promise<(TaskForEmployee & { id: number })[]> => {
  const res = await companyTaskManagerApi.get(`/${companyId}`);
  return res.data;
};

export const deleteTaskForEmployee = async (
  companyId: number,
  taskId: number
) => {
  const res = await companyTaskManagerApi.delete(
    `/companies/${companyId}/jobs/${taskId}`
  );

  return res.data;
};

export const useGetAllTaskForEmployee = (companyId: number) => {
  return useQuery({
    queryKey: ['company-tasks', companyId],
    queryFn: () => getAllTaskForEmployee(companyId),
    enabled: !!companyId,
  });
};

export const useDeleteTaskForEmployee = (companyId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId }: { taskId: number }) =>
      deleteTaskForEmployee(companyId, taskId),

    onSuccess: () => {
      // Làm mới danh sách task của company
      queryClient.invalidateQueries({
        queryKey: ['company-tasks', companyId],
      });

      toast.success('Xóa task thành công!');
    },

    onError: (err: AxiosError) => {
      if (err?.response?.data?.detail) {
        toast.error(`Có lỗi: ${err.response.data.detail}`);
      } else {
        toast.error('Đã có lỗi xảy ra khi xóa task!');
      }
    },
  });
};

export const useCreateTaskForEmployee = (companyId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TaskForEmployee) =>
      createTaskForEmployee(companyId, data),

    onSuccess: (newTask) => {
      // Tuỳ bạn có query list tasks không
      // invalidate query list task của company
      queryClient.invalidateQueries({ queryKey: ['company-tasks', companyId] });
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

export const useUpdateTaskForEmployee = ({
  companyId,
}: {
  companyId: number;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      jobId,
      data,
    }: {
      jobId: number;
      data: Partial<
        Pick<
          TaskForEmployee,
          | 'duration'
          | 'name'
          | 'skillNeeded'
          | 'description'
          | 'expected_weekday'
          // | 'expected_date'
          // | 'shipment_date'
          | 'factoryId'
        >
      >;
    }) => updateTaskForEmployee(companyId, jobId, data),

    onSuccess: () => {
      toast.success('Cập nhập thành công!');
      queryClient.invalidateQueries({
        queryKey: ['company-tasks', companyId],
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

export const generateMockTask = (): Partial<TaskForEmployee> => {
  const day = fakerVI.number.int({ min: 1, max: 6 });
  return {
    name: fakerVI.commerce.productName(), // tên công việc
    duration: fakerVI.number.int({ min: 1, max: 5 }), // thời gian làm
    skillNeeded: fakerVI.person.jobTitle(), // kỹ năng
    description: fakerVI.lorem.sentence(), // mô tả
    expected_weekday: fakerVI.number.int({ min: 1, max: 5 }), // ngày dự kiến
    // shipment_date: fakerVI.date.soon({ days: day }), // ngày giao hàng
    // locationId: faker.number.int({ min: 1, max: 20 }), // id địa điểm
    // location: {
    //   id: faker.number.int({ min: 1, max: 20 }),
    //   name: faker.location.city(),
    //   address: faker.location.streetAddress(),
    //   type: 'factory',
    // },
  };
};
