'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Job, useJobStore } from '@/lib/store/jobStore';
import { useMachineStore } from '@/lib/store/machineStore';
import _ from 'lodash';
import { Reorder } from 'motion/react';
import { useState } from 'react';
import JobEditDialog from './JobEditDialog';
import { JobForm } from './JobForm';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { Input } from './ui/input';
import { Separator } from './ui/separator';
import { Spinner } from './ui/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';

export function DeleteJobDialog({ job }: { job: Job }) {
  const [isDeleteable, setisDeleteable] = useState(false);
  const { fetchJobs, deleteJob, loading } = useJobStore();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => {
            // deleteMachine(N  umber(params.projectId), m.id);
          }}>
          Xóa
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className=" mb-6">
            Bạn có chắc là muốn xóa công việc này chứ?
          </DialogTitle>
          <DialogDescription className=" gap-2 flex flex-col">
            <p>
              Việc xóa sẽ xóa luôn tất cả các quá trình vận hành liên quan đến
              công việc này
            </p>
            <span>
              Gõ tên công việc{' '}
              <span className="font-mono text-blue-600">{job.name}</span> để xóa
            </span>
            <Input
              placeholder={job.name}
              onChange={(e) => {
                if (e.target.value === job.name) setisDeleteable(true);
              }}></Input>
            <Button
              disabled={!isDeleteable}
              variant={'destructive'}
              onClick={async (e) => {
                await deleteJob({ projectId: job.projectId, jobId: job.id });
                await fetchJobs(job.projectId);
              }}>
              {loading && <Spinner />}
              Xóa
            </Button>
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

export function CreateJobFormDialog({ projectId }: { projectId: number }) {
  const [open, setOpen] = useState(false);
  const { addJob } = useJobStore();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add Job</Button>
      </DialogTrigger>
      <DialogContent>
        <JobForm
          onSubmit={async (e) => {
            await addJob({ ...e, projectId: projectId });
            setOpen(false);
          }}></JobForm>
      </DialogContent>
    </Dialog>
  );
}

function JobOperatorOrder({
  operations = [],
}: {
  operations?: Job['operationListJson'];
}) {
  const { machines } = useMachineStore();
  const [items, setItems] = useState(operations);
  return (
    <Reorder.Group
      className=" flex m-4 bg-gray-100"
      as="ul"
      axis="x"
      values={items}
      onReorder={setItems}>
      {items.map((item) => {
        const machine = _.find(machines, function (o) {
          return o.id === item.machineId;
        });
        return (
          <Reorder.Item
            key={item.id}
            value={item}
            className=" h-12 rounded-sm bg-amber-400 border-2"
            style={{
              backgroundColor: machine?.color,
              width: item.processingTime * 36,
            }}>
            {/* {item.id} */}
          </Reorder.Item>
        );
      })}
    </Reorder.Group>
  );
}

export function JobTable({ projectId }: { projectId: number }) {
  const { jobs, fetchJobs, deleteJob, loading, error } = useJobStore();
  return (
    <div className="">
      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle>Job Manager</CardTitle>
          <CreateJobFormDialog projectId={projectId}></CreateJobFormDialog>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Loading machines...</p>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : jobs.length === 0 ? (
            <p>No machines found.</p>
          ) : (
            <Accordion type="multiple" className=" mt-10">
              <div className="w-full grid grid-cols-12 font-bold my-4 gap-4">
                <div className=" col-span-1">Id</div>
                <div className=" col-span-2">Tên</div>
                <div className=" col-span-1">Màu</div>

                <div className=" col-span-2 overflow-ellipsis">Mô tả</div>
                <div className=" col-span-2">Hành động</div>
              </div>

              <Separator></Separator>
              {jobs.map((job) => (
                <AccordionItem key={job.id} value={job.id.toString()}>
                  <div className="w-full grid grid-cols-12 gap-4">
                    <div className=" col-span-1 flex items-center">
                      {job.id}
                    </div>
                    <div className=" col-span-2  flex items-center">
                      {job.name}
                    </div>
                    <div className=" col-span-1  flex items-center">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            style={{ backgroundColor: job.color! }}
                            className=" w-26 border-2"></Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{job.color}</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <div className="col-span-2  flex items-center ">
                      <p className=" truncate">{job.description}</p>
                    </div>

                    <div className=" flex gap-4">
                      <DeleteJobDialog
                        job={{
                          ...job,
                          color: job.color ?? '#FFFFFF', // fallback color
                        }}></DeleteJobDialog>
                      <JobEditDialog
                        jobDefault={job}
                        projectId={projectId}></JobEditDialog>
                    </div>
                    <div className=" col-start-12  col-span-1  flex items-center">
                      <AccordionTrigger className="hover:bg-muted rounded-md">
                        Chi tiết công việc
                      </AccordionTrigger>
                    </div>
                  </div>

                  <AccordionContent className="  ">
                    {/* {job.operations?.map((op) => {
                      const machine = _.find(machines, {
                        id: op.machineId,
                      });
                      return (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div
                              className={` h-[32px] rounded-md m-0.5`}
                              style={{
                                backgroundColor: machine?.color,
                                width: 32 * op.processingTime,
                              }}></div>
                          </TooltipTrigger>
                          <TooltipContent>
                            {machine?.code} : {op.processingTime}
                          </TooltipContent>
                        </Tooltip>
                      );
                    })} */}
                    <JobOperatorOrder
                      operations={job.operationListJson}></JobOperatorOrder>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
