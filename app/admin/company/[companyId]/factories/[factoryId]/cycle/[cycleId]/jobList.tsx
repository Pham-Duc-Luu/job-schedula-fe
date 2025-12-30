'use client';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import {
  createJobInFactoryCycle,
  CreateOperatorTask,
  genMocJob,
  getJobInFactoryCycle,
} from '@/lib/admin-api/api/job';

import { getFactoryDetail } from '@/lib/admin-api/api/factory';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { JobForm } from './JobForm';
import { ReorderTask } from './TaskInJob';

export const useCreateJobMutation = () => {
  return;
};
const JobList = () => {
  const { companyId, factoryId, cycleId } = useParams();
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const getFactoryCycle = useQuery({
    queryKey: ['factory-cycle', companyId, factoryId, cycleId],
    queryFn: () => getFactoryDetail(Number(factoryId), Number(companyId)),
  });

  const createJobMutation = useMutation({
    mutationFn: (e: CreateOperatorTask) =>
      createJobInFactoryCycle(
        {
          companyId: Number(companyId),
          factoryCycleId: Number(cycleId),
          factoryId: Number(factoryId),
        },
        e
      ),
    onSuccess: () => {
      toast.success('Tạo công việc thành công');
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
      setOpen(false);
    },
    onError: (err: any) => {
      toast.error(`Đã có lỗi: ${err.message}`);
    },
  });

  const getJob = useQuery({
    queryKey: ['jobs', companyId, factoryId, cycleId],
    queryFn: () =>
      getJobInFactoryCycle({
        companyId: Number(companyId),
        factoryCycleId: Number(cycleId),
        factoryId: Number(factoryId),
      }),
  });

  return (
    <div className=" mt-8">
      <div className=" flex justify-between">
        <h1 className=" font-bold">Danh sách công việc có trong nhà máy</h1>
        <Dialog onOpenChange={setOpen} open={open}>
          <DialogTrigger asChild>
            <Button> Tạo công việc</Button>
          </DialogTrigger>
          <DialogContent>
            <JobForm
              initData={genMocJob(Number(factoryId))}
              isPending={createJobMutation.isPending}
              onSubmit={(e) => {
                createJobMutation.mutate({
                  ...e,
                  factoryCycleId: Number(factoryId),
                });
              }}></JobForm>
          </DialogContent>
        </Dialog>
      </div>

      <Accordion type="multiple">
        {getJob.data?.map((item, index) => (
          <AccordionItem key={index} value={String(index)}>
            <AccordionTrigger>
              {index + 1} . {item.name}
            </AccordionTrigger>
            <AccordionContent className="">
              <div>{item.description}</div>
              <ReorderTask
                jobId={item.id}
                machinnesList={getFactoryCycle.data?.machines?.filter(
                  (m) => m.status === 'approved'
                )}></ReorderTask>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
};

export default JobList;
