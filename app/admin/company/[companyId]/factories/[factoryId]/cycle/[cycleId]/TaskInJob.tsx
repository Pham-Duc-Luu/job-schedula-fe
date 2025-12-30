'use client';

import { Button } from '@/components/ui/button';
import {
  ButtonGroup,
  ButtonGroupSeparator,
} from '@/components/ui/button-group';
import {
  Button as HeroButton,
  ButtonGroup as HeroButtonGroup,
} from '@heroui/button';

import { TaskFormDialog } from '@/components/TimeInput';
import {
  deleteJobInFactoryCycle,
  useCreateOpInJob,
  useDeleteOpInJob,
  useOpInJob,
  useSwapOpsInJob,
  useUpdateOpInJob,
} from '@/lib/admin-api/api/job';
import { MachineResponse } from '@/lib/admin-api/api/machine';
import { convertHourMinuteToHour, formatTime } from '@/lib/utils';
import { Card, CardBody } from '@heroui/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ChevronDown,
  ChevronUp,
  FilePenLine,
  Plus,
  Trash,
  Trash2,
} from 'lucide-react';
import { useParams } from 'next/navigation';
import { toast } from 'react-toastify';
export interface Task {
  machine: MachineResponse;
  hour: number;
  minute: number;
}

export const ReorderTask = ({
  machinnesList = [],
  jobId,
}: {
  machinnesList?: MachineResponse[];
  jobId: number;
  // listOperatorTask?: OperatorTask[];
}) => {
  const queryClient = useQueryClient();
  const { companyId, factoryId, cycleId } = useParams();

  const deleteJobImFactoryuCycle = useMutation({
    mutationFn: () =>
      deleteJobInFactoryCycle({
        companyId: Number(companyId),
        factoryCycleId: Number(cycleId),
        factoryId: Number(factoryId),
        jobId: jobId,
      }),
    onSuccess: () => {
      toast.success('Xóa thành công');
      queryClient.invalidateQueries({ queryKey: ['jobs', companyId] });
    },
    onError: (err: any) => {
      toast.error(`Có lỗi: ${err.message}`);
    },
  });

  const createOpInJob = useCreateOpInJob({
    companyId: Number(companyId),
    factoryId: Number(factoryId),
    factoryCycleId: Number(cycleId),
    jobId,
  });

  const deleteOpInJob = useDeleteOpInJob({
    companyId: Number(companyId),
    factoryId: Number(factoryId),
    factoryCycleId: Number(cycleId),
    jobId,
  });

  const updateOpInJob = useUpdateOpInJob({
    companyId: Number(companyId),
    factoryId: Number(factoryId),
    factoryCycleId: Number(cycleId),
    jobId,
  });

  const opInJobQuery = useOpInJob({
    companyId: Number(companyId),
    factoryId: Number(factoryId),
    factoryCycleId: Number(cycleId),
    jobId,
  });

  const swapOpInJob = useSwapOpsInJob({
    companyId: Number(companyId),
    factoryId: Number(factoryId),
    factoryCycleId: Number(cycleId),
    jobId,
  });

  return (
    <>
      <HeroButtonGroup className="mx-2 my-4">
        <TaskFormDialog
          machinnesList={machinnesList}
          onSubmit={(e) => {
            createOpInJob.mutate({
              data: {
                machineId: e.machine.id,
                duration: convertHourMinuteToHour({
                  hour: e.hour,
                  minute: e.minute,
                }),
              },
            });
          }}>
          <HeroButton
            radius="sm"
            color="primary"
            size="sm"
            startContent={<Plus />}>
            Tạo task
          </HeroButton>
        </TaskFormDialog>
        {/* <ButtonGroupSeparator /> */}
        {/* <HeroButton
          radius="sm"
          size="sm"
          color="success"
          onPress={() => {
            updateTaskInJobMution.mutate({
              jobId,
              listOperatorTask: items.map((i) => ({
                machineId: i.machine.id,
                opDuration: Math.round((i.hour + i.minute / 60) * 100) / 100,
              })),
            });
          }}
          endContent={<Save />}>
          Lưu Job
        </HeroButton> */}
        <HeroButton
          color="danger"
          size="sm"
          endContent={<Trash2 />}
          onClick={(e) => {
            deleteJobImFactoryuCycle.mutate();
          }}>
          Xóa
        </HeroButton>
      </HeroButtonGroup>

      {opInJobQuery.data && (
        <div>
          {opInJobQuery.data
            .map((item) => {
              const hour = Math.floor(item.duration);
              const minute = Math.round((item.duration - hour) * 60);
              return {
                ...item,
                hour,
                minute,
              };
            })
            .map((item, index) => (
              <Card className=" w-full py-1 m-3 ">
                <CardBody className=" flex flex-row justify-between items-center gap-4">
                  <div className=" flex justify-start items-center gap-4">
                    <span className=" text-xl font-bold">
                      Bước {item.task_index + 1}
                    </span>
                    <div>
                      <p className=" font-bold">
                        Máy thực hiện: {item.machine.code} - {item.machine.name}
                      </p>
                      <p className=" text-sm">
                        Thời gian thực hiện:{' '}
                        {formatTime(item.hour, item.minute)}
                      </p>
                    </div>
                  </div>

                  <ButtonGroup className="mx-2 my-4">
                    <Button
                      disabled={index === 0}
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        swapOpInJob.mutate({
                          op_1_id: item.id,
                          op_2_id: opInJobQuery.data[index - 1].id,
                        });
                      }}>
                      <ChevronUp />
                    </Button>
                    <ButtonGroupSeparator />
                    <Button
                      onClick={() => {
                        swapOpInJob.mutate({
                          op_1_id: item.id,
                          op_2_id: opInJobQuery.data[index + 1].id,
                        });
                      }}
                      variant="outline"
                      size="sm"
                      disabled={index === opInJobQuery.data.length - 1}>
                      <ChevronDown />
                    </Button>
                    <ButtonGroupSeparator />
                    <TaskFormDialog
                      machinnesList={machinnesList}
                      initData={item}
                      onSubmit={(e) => {
                        updateOpInJob.mutate({
                          jobOpId: item.id,
                          data: {
                            machineId: e.machine.id,
                            duration: convertHourMinuteToHour({
                              hour: e.hour,
                              minute: e.minute,
                            }),
                          },
                        });
                      }}>
                      <Button variant="outline" size="sm">
                        <FilePenLine />
                      </Button>
                    </TaskFormDialog>

                    <ButtonGroupSeparator />
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={(e) => {
                        deleteOpInJob.mutate({ jobOpId: item.id });
                      }}>
                      <Trash />
                    </Button>
                  </ButtonGroup>
                </CardBody>
              </Card>
            ))}
        </div>
      )}
    </>
  );
};
