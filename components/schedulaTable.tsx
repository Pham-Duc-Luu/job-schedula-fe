import { useJobStore } from '@/lib/store/jobStore';
import { useMachineStore } from '@/lib/store/machineStore';
import { outputSchedula, useSchedula } from '@/lib/store/schedulaStore';
import _ from 'lodash';
import { useEffect, useState } from 'react';
import Chart from 'react-google-charts';

const SchedulaTable = () => {
  const { jobs } = useJobStore();

  const { schedula, getSchedula } = useSchedula();
  const { machines } = useMachineStore();
  console.log();

  useEffect(() => {
    getSchedula({
      jobs: jobs.map((item) => {
        return {
          jobId: item.id,
          tasks: item.operationListJson.map((i) => {
            return [
              _.findIndex(machines, function (o) {
                return o.id == i.machineId;
              }),
              i.processingTime,
            ];
          }),
        };
      }),
    });
  }, [jobs]);

  const [data, setData] = useState();
  useEffect(() => {
    schedula && setData(buildTimelineData(schedula));
  }, [schedula]);
  return (
    <div>
      <Chart chartType="Timeline" data={data} width="100%" height="400px" />
    </div>
  );
};

function buildTimelineData(schedule: outputSchedula) {
  const header = [
    { type: 'string', id: 'Machine' },
    { type: 'string', id: 'Task' },
    { type: 'string', id: 'style', role: 'style' },
    { type: 'date', id: 'Start' },
    { type: 'date', id: 'End' },
  ];

  const rows: (string | Date)[][] = [];

  for (const machine of schedule.machines) {
    for (const task of machine.tasks) {
      const startDate = new Date(task.start * 1000);
      const endDate = new Date(task.end * 1000);

      rows.push([
        `Machine ${machine.machine_id + 1}`,
        `Job ${task.job + 1} - Task ${task.task_index + 1}`,
        '#cbb69d',
        startDate,
        endDate,
      ]);
    }
  }

  return [header, ...rows];
}

export default SchedulaTable;
