import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { getFactoryDetail } from '@/lib/admin-api/api/factory';
import {
  getFactoryCycleDetail,
  useUpdateScheduleForJobInCycle,
} from '@/lib/admin-api/api/factoryCycle';
import { getJobInFactoryCycle } from '@/lib/admin-api/api/job';
import {
  OutputJobInFactoryForSchedula,
  timeNumberToDate,
} from '@/lib/admin-api/api/schedula';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import _ from 'lodash';
import { Save } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import Chart from 'react-google-charts';

const SchedulaOptions = () => {
  const { companyId, factoryId, cycleId } = useParams();

  const JobInFactoryForSchedulaQuery = useQuery<OutputJobInFactoryForSchedula>({
    queryKey: ['schedulaResult'],
  });

  const queryClient = useQueryClient();

  const getFactory = useQuery({
    queryKey: ['factory', companyId],
    queryFn: () => getFactoryDetail(Number(factoryId), Number(companyId)),
  });

  const getFactoryCycleDetailQuery = useQuery({
    queryKey: ['factory-cycle-detail'],
    queryFn: () =>
      getFactoryCycleDetail({
        companyId: Number(companyId),
        cycleId: Number(cycleId),
        factoryId: Number(factoryId),
      }),
  });

  const getJob = useQuery({
    queryKey: ['jobs', companyId],
    queryFn: () =>
      getJobInFactoryCycle({
        companyId: Number(companyId),
        factoryCycleId: Number(cycleId),
        factoryId: Number(factoryId),
      }),
  });

  const [data, setData] = useState<(string | Date)[][]>();

  const updateScheduleMutation = useUpdateScheduleForJobInCycle({
    companyId: Number(companyId),
    factoryId: Number(factoryId),
    cycleId: Number(cycleId),
  });

  useEffect(() => {
    const flatJobOps = _.flatMap(getJob.data, (job) =>
      job.job_ops.map((op) => ({
        ...op,
        jobId: job.id,
        jobName: job.name,
        factoryCycleId: job.factoryCycleId,
      }))
    );

    const result = flatJobOps.map((t) => [
      t.jobName,
      t.machineCode,

      timeNumberToDate(t.start * 100),
      timeNumberToDate(t.end * 100),
    ]);

    setData([
      ...[
        [
          { type: 'string', id: 'Company' },
          { type: 'string', id: 'Job' },
          { type: 'date', id: 'Start' },
          { type: 'date', id: 'End' },
        ],
      ],
      ...result,
    ]);
  }, [getJob.data]);

  return (
    <>
      <div>
        <ButtonGroup>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                className=""
                variant={'outline'}
                onClick={(e) => {
                  if (JobInFactoryForSchedulaQuery.data?.machines) {
                    const flatTasks = _.flatMap(
                      JobInFactoryForSchedulaQuery.data?.machines,
                      (machine) =>
                        machine.tasks.map((task) => ({
                          machine_id: machine.machine_id,
                          ...task,
                        }))
                    );

                    updateScheduleMutation.mutate({
                      items: flatTasks.map((i) => ({
                        jobId: i.job,
                        task_index: i.task_index,
                        end: i.end / 100,
                        start: i.start / 100,
                      })),
                    });
                  }
                }}>
                <Save />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Lưu lịch trình</p>
            </TooltipContent>
          </Tooltip>
        </ButtonGroup>
      </div>
      {data && (
        <Chart
          chartType="Timeline"
          data={data}
          width="100%"
          height="100%"
          className=" my-6"
        />
      )}
    </>
  );
};

export default SchedulaOptions;
