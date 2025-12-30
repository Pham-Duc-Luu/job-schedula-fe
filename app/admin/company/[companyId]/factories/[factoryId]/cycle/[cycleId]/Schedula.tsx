'use client';

import { getJobInFactoryCycle } from '@/lib/admin-api/api/job';
import {
  formatSchedula,
  InputJobInFactoryForSchedula,
  useGenSchedulaMutation,
} from '@/lib/admin-api/api/schedula';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getFactoryDetail } from '@/lib/admin-api/api/factory';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import Chart from 'react-google-charts';

const avaliableAlgorithms = [
  { value: 'makespan', label: 'Tối ưu thời gian hoàn thành toàn bộ công việc' },
];

const Schedula = () => {
  const { companyId, factoryId, cycleId } = useParams();

  const getJob = useQuery({
    queryKey: ['jobs', companyId],
    queryFn: () =>
      getJobInFactoryCycle({
        companyId: Number(companyId),
        factoryCycleId: Number(cycleId),
        factoryId: Number(factoryId),
      }),
  });

  const getFactory = useQuery({
    queryKey: ['factory', companyId],
    queryFn: () => getFactoryDetail(Number(factoryId), Number(companyId)),
  });

  const mutation = useGenSchedulaMutation();

  const [algorithm, setalgorithm] = useState(avaliableAlgorithms[0]);

  const getJobHaveTask = () => {
    return getJob.data?.filter((i) => i.job_ops && i.job_ops.length > 0);
  };

  const triggerGenSchedula = () => {
    const jobs: InputJobInFactoryForSchedula['jobs'] | undefined =
      getJobHaveTask()
        ?.map((job) => {
          // Lấy tasks từ listOperatorTask
          const tasks: [string, number][] =
            job.job_ops?.map((task) => {
              return [
                task.machineId.toString(),
                Math.floor(task.duration * 100),
              ]; // duration trong mảng
            }) ?? [];

          return { tasks, job_id: job.id };
        })
        .filter((i) => i.tasks.length);

    jobs && mutation.mutate({ jobs: jobs });
  };

  const [data, setData] = useState<ReturnType<typeof formatSchedula>>();

  useEffect(() => {
    const machineInFactory = getFactory.data?.machines;
    const machineInSche = mutation.data?.machines;
    const jobInFactory = getJob.data;

    if (machineInSche && machineInFactory && jobInFactory) {
      const temp = formatSchedula({
        machineInFactory,
        machineInSche,
        jobInFactory,
      });

      setData(temp);
    }
  }, [mutation.data]);

  return (
    <>
      <div className=" mt-6 ">
        <div className=" flex  justify-between items-center">
          <h1 className=" font-bold"> Công việc được sắp xêp</h1>

          <ButtonGroup>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <ChevronDown />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuRadioGroup
                  defaultValue={algorithm.value}
                  onValueChange={(e) => {
                    const a = avaliableAlgorithms.find((i) => i.value === e);
                    a && setalgorithm(a);
                  }}>
                  {avaliableAlgorithms.map((item) => (
                    <DropdownMenuRadioItem value={item.value}>
                      {item.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button onClick={triggerGenSchedula}>
              Tạo lịch trình <ArrowRight />
            </Button>
          </ButtonGroup>
        </div>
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

export default Schedula;
