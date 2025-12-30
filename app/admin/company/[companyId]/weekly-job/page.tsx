'use client';

import { useGetAllTaskForEmployee } from '@/lib/company-task-api/jobForEmployee';
import { Tab, Tabs } from '@heroui/react';
import { useParams } from 'next/navigation';
import GraphUI from './graph/GraphUI';
import JobTable from './jobTable';
import ScheduleJob from './ScheduleJob';
const page = () => {
  const { companyId } = useParams();

  const weeklyDayJobMenu = [
    { key: 'job list', label: 'Danh sách công việc' },
    { key: 'job calender', label: 'lịch trình công việc' },
  ] as const;
  const { data: tasks, isLoading } = useGetAllTaskForEmployee(
    Number(companyId)
  );

  return (
    <div className="p-6 w-full">
      <div className="flex justify-between items-center mb  -4">
        <h1 className="text-2xl font-bold">Công việc hàng tuần</h1>
      </div>
      <div className="flex w-full flex-col">
        <Tabs aria-label="Options" className="" radius={'none'}>
          <Tab
            className=" rounded-sm"
            key={'job list'}
            title={'Danh sách công việc'}>
            <JobTable companyId={Number(companyId)}></JobTable>
          </Tab>
          <Tab
            className=" rounded-sm"
            key={'job calender'}
            title={'lịch trình công việc'}>
            <ScheduleJob></ScheduleJob>
          </Tab>

          <Tab
            className=" rounded-sm"
            key={'moving schedula'}
            title={'Sơ đồ di chuyển'}>
            <GraphUI></GraphUI>
          </Tab>
        </Tabs>
      </div>
    </div>
  );
};

export default page;
