'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Spinner } from '@/components/ui/spinner';
import { useEmployeesByCompany } from '@/lib/admin-api/api/employee';
import { useFactoriesQuery } from '@/lib/admin-api/api/factory';
import {
  useGenSchedulaForEmployee,
  useGetAllTaskForEmployee,
  useJobJson,
} from '@/lib/company-task-api/jobForEmployee';
import { getDateFromWeekday } from '@/lib/utils';
import viLocale from '@fullcalendar/core/locales/vi';
import interactionPlugin from '@fullcalendar/interaction';
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import { useParams } from 'next/navigation';
import 'react-big-calendar/lib/css/react-big-calendar.css';
const ScheduleJob = () => {
  const { companyId } = useParams();

  const jobJson = useJobJson(Number(companyId));
  const scheduledJob = useGenSchedulaForEmployee();

  const taskForEmployees = useGetAllTaskForEmployee(Number(companyId));
  const employees = useEmployeesByCompany(Number(companyId));

  const factories = useFactoriesQuery(Number(companyId));
  const { data, isLoading, isError, refetch } = useGetAllTaskForEmployee(
    Number(companyId)
  );

  return (
    <>
      <Card>
        <CardHeader className="">
          <div>
            <Button
              disabled={scheduledJob.isPending}
              onClick={() => {
                scheduledJob.mutate(jobJson.data);
              }}>
              {scheduledJob.isPending && <Spinner></Spinner>}
              Tạo lịch trình công việc cho nhân viên
            </Button>
          </div>
          <CardContent>
            <FullCalendar
              plugins={[timeGridPlugin, interactionPlugin]}
              initialView="timeGridWeek"
              locale={viLocale}
              eventOverlap={false}
              slotDuration="01:00:00"
              snapDuration="01:00:00"
              slotMinTime="06:00:00"
              // slotMaxTime="22:00:00"
              selectable={false}
              editable={false}
              select={(info) => {}}
              // eventClick={(info )}
              eventContent={(arg) => {
                const { employeeId, jobId, locationId } =
                  arg.event.extendedProps;

                const employee = employees.data?.find(
                  (em) => em.id === Number(employeeId)
                );

                const factory = factories.data?.find(
                  (fa) => fa.id === Number(locationId)
                );
                const task = taskForEmployees.data?.find(
                  (ta) => ta.id === Number(jobId)
                );
                return (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <div
                        className="w-full h-full cursor-pointer "
                        style={{ fontSize: 12, lineHeight: 1.3 }}>
                        {/* Thời gian */}
                        <div className="m-1 ">{arg.timeText}</div>

                        {/* Tên công việc */}
                        <div className="mx-1 truncate font-semibold">
                          {task?.name ?? 'Chưa xác định'}
                        </div>
                      </div>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side="left" className="w-64">
                      <DropdownMenuLabel className="text-sm font-semibold">
                        📋 Công việc được sắp xếp
                      </DropdownMenuLabel>

                      <div className="px-3 py-2 space-y-2 text-sm">
                        <div>
                          <span className="text-gray-500"> Công việc:</span>
                          <div className="font-medium">{task?.name ?? '—'}</div>
                        </div>

                        <div>
                          <span className="text-gray-500"> Nhà máy:</span>
                          <div className="font-medium">
                            {factory?.name ?? '—'}
                          </div>
                        </div>

                        <div>
                          <span className="text-gray-500"> Công nhân:</span>
                          <div className="font-medium">
                            {employee?.fullName ?? '—'}
                          </div>
                        </div>
                      </div>
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
              }}
              selectMirror={true}
              // events={scheduledJob.data?.flatMap((employee) =>
              //   employee.jobs.map((job) => ({
              //     title: '', // có thể bỏ trống
              //     start: job.start,
              //     end: job.end,

              //     extendedProps: {
              //       employeeId: employee.employeeId,
              //       jobId: job.jobId,
              //       locationId: job.locationId,
              //     },
              //   }))
              // )}

              events={data?.map((job) => {
                return {
                  title: '', // có thể bỏ trống
                  start: getDateFromWeekday(
                    job.scheduled_weekday,
                    job.start_hour
                  ),
                  end: getDateFromWeekday(job.scheduled_weekday, job.end_hour),

                  extendedProps: {
                    employeeId: job.employeeId,
                    jobId: job.id,
                    locationId: job.factoryId,
                  },
                };
              })}
            />
          </CardContent>
        </CardHeader>
      </Card>
    </>
  );
};

export default ScheduleJob;
