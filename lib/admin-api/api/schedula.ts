import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { unAuthApi as api } from '../../axios';
import { CreateOperatorTask } from './job';
import { MachineResponse } from './machine';

export interface InputTask {
  machineId: string;
  duration: number;
}

export interface InputJobInFactoryForSchedula {
  jobs: {
    tasks: [InputTask['machineId'], InputTask['duration']][];
    job_id: number;
  }[];
}

export interface OutputJobInFactoryForSchedula {
  status: string;
  objective: number;
  machines: {
    machine_id: string;
    tasks: {
      job: number;
      task_index: number;
      start: number;
      end: number;
      duration: number;
    }[];
  }[];
  statistics: {
    conflicts: number;
    branches: number;
    wall_time_sec: number;
  };
}

export const genSchedula = async (
  input: InputJobInFactoryForSchedula
): Promise<OutputJobInFactoryForSchedula> => {
  const { data } = await api.post(`/schedula`, input);
  return data;
};

export function timeNumberToDate(value: number): Date {
  const hour = Math.floor(value / 100);
  const raw = value % 100; // phần phút dạng xx (nhưng thực chất là x * 6 phút)
  const minute = Math.round(raw * 0.6);

  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date;
}

export function flattenMachines(
  machines: OutputJobInFactoryForSchedula['machines'],
  machinnesList: MachineResponse[],
  jobList: (CreateOperatorTask & { id: number })[]
) {
  return machines.flatMap((m) =>
    m.tasks.map((t) => [
      m.machine_id,
      '',
      timeNumberToDate(t.start),
      timeNumberToDate(t.end),
    ])
  );
}

export const useGenSchedulaMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    OutputJobInFactoryForSchedula,
    unknown,
    InputJobInFactoryForSchedula
  >({
    mutationFn: genSchedula,
    onSuccess: (data) => {
      toast.success('Tạo lịch thành công!!');
      // Có thể invalidate query nếu cần
      // queryClient.invalidateQueries(['someQueryKey']);
      queryClient.setQueryData(['schedulaResult'], data);
    },
    onError: (error) => {
      toast.error('Tạo lịch không thành công!!');
    },
  });
};

export const formatSchedula = ({
  machineInFactory,
  machineInSche,
  jobInFactory,
}: {
  machineInFactory: MachineResponse[];
  machineInSche: OutputJobInFactoryForSchedula['machines'];
  jobInFactory: (CreateOperatorTask & { id: number })[];
}) => {
  const temp = machineInSche
    .map((i) => {
      const machineLabel = machineInFactory.find(
        (o) => o.id === Number(i.machine_id)
      )?.code;

      const tasksWithlabel = i.tasks.map((o) => {
        const jobLabel = jobInFactory.find((n) => n.id === o.job)?.name;

        const taskLabel = jobLabel
          ? `${jobLabel} - Bước ${o.task_index + 1}`
          : `Bước ${o.task_index + 1}`;

        return { ...o, jobLabel, taskLabel };
      });

      return {
        ...i,
        machineLabel: machineLabel ? machineLabel : '',
        tasksWithlabel,
      };
    })
    .flatMap((m) =>
      m.tasksWithlabel.map((t) => [
        m.machineLabel,
        t.taskLabel,
        timeNumberToDate(t.start),
        timeNumberToDate(t.end),
      ])
    );

  const columns = [
    { type: 'string', id: 'Máy móc' },
    { type: 'string', id: 'Name' },
    { type: 'date', id: 'Start' },
    { type: 'date', id: 'End' },
  ];

  return [columns, ...temp];
};
