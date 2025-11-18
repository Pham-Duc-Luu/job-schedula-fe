'use client';

import { JobTable } from '@/components/JobTable';
import MachineManageTable from '@/components/MachinesTable';
import SchedulaTable from '@/components/schedulaTable';
import { useJobStore } from '@/lib/store/jobStore';
import { useMachineStore } from '@/lib/store/machineStore';
import { useParams } from 'next/navigation';
import { useEffect } from 'react';

export default function MachineManagerPage() {
  const params = useParams<{ projectId: string }>();

  const { fetchMachinesInProjecr } = useMachineStore();
  const { fetchJobs } = useJobStore();
  useEffect(() => {
    fetchMachinesInProjecr(Number(params.projectId));
    fetchJobs(Number(params.projectId));
  }, [fetchMachinesInProjecr, params.projectId]);

  return (
    <>
      <div className=" p-6">
        <MachineManageTable></MachineManageTable>
        <JobTable projectId={Number(params.projectId)}></JobTable>
        <SchedulaTable></SchedulaTable>
        {/* <JobTaskChart></JobTaskChart> */}
      </div>
    </>
  );
}
