'use client';

import {
  useCreateEmployeeBlockedTime,
  useEmployeeBlockedTimes,
  useUpdateEmployeeBlockedTime,
} from '@/lib/employee-api/blocked_time';
import { EventSourceInput } from '@fullcalendar/core/index.js';
import viLocale from '@fullcalendar/core/locales/vi';
import interactionPlugin from '@fullcalendar/interaction';
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import { getLocalTimeZone } from '@internationalized/date';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import './calender.css';
import EmployeeSchedulaForm, {
  weekdayToCalendarDate,
} from './EmployeeSchedulaForm';
type SelectedEvent = {
  id?: number;
  title?: string;
  description?: string;
  startHour: number;
  duration: number;
  weekDay: number;
};

const PersionalCalendar = () => {
  const { employeeId } = useParams();

  const createBlockTime = useCreateEmployeeBlockedTime(Number(employeeId));
  const [open, setOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SelectedEvent>();
  const [events, setEvents] = useState<EventSourceInput | []>([]);
  const employeeBlockedTime = useEmployeeBlockedTimes(Number(employeeId));
  const updateBlockedTime = useUpdateEmployeeBlockedTime(Number(employeeId));

  useEffect(() => {
    employeeBlockedTime.data &&
      setEvents(
        employeeBlockedTime.data.map((blockedTime) => {
          const start = weekdayToCalendarDate(
            blockedTime.expected_weekday
          ).toDate(getLocalTimeZone());

          start.setHours(blockedTime.start_hour);
          // 3️⃣ Tính end
          const end = new Date(start);
          end.setHours(start.getHours() + blockedTime.job_duration);

          return {
            start,
            end,
            id: blockedTime.id.toString(),
            title: blockedTime.title,
            description: blockedTime.description,
          };
        })
      );
  }, [employeeBlockedTime.data]);

  return (
    <>
      <EmployeeSchedulaForm
        onSubmit={(data) => {
          console.log(data);

          // neu la create
          if (!data.id) {
            createBlockTime.mutate({
              title: data.title,
              description: data.description,
              expected_weekday: data.weekday,
              start_hour: data.startHour,
              job_duration: data.duration,
            });
          } else {
            updateBlockedTime.mutate({
              blockedTimeId: data.id,
              data: {
                title: data.title,
                description: data.description,
                expected_weekday: data.weekday,
                start_hour: data.startHour,
                job_duration: data.duration,
              },
            });
          }
        }}
        startHour={selectedEvent?.startHour ?? 0}
        open={open}
        id={selectedEvent?.id}
        duration={selectedEvent?.duration ?? 0}
        weekday={selectedEvent?.weekDay ?? 0}
        isLoading={createBlockTime.isPending}
        title={selectedEvent?.title || ''}
        description={selectedEvent?.description || ''}
        onClose={() => {
          setOpen(false);
        }}></EmployeeSchedulaForm>
      <FullCalendar
        selectable={true}
        plugins={[timeGridPlugin, interactionPlugin]}
        initialView="timeGridWeek"
        locale={viLocale}
        eventOverlap={false}
        slotDuration="01:00:00"
        snapDuration="01:00:00"
        slotMinTime="06:00:00"
        slotMaxTime="22:00:00"
        eventClick={(info) => {
          const event = info.event;
          const selectBlock = employeeBlockedTime.data?.find(
            (i) => i.id.toString() == event.id
          );
          if (selectBlock) {
            setSelectedEvent({
              id: selectBlock.id,
              title: selectBlock.title,
              description: selectBlock.description,
              startHour: selectBlock.start_hour,
              duration: selectBlock.job_duration,
              weekDay: selectBlock.expected_weekday,
            });
            setOpen(true);
          }
        }}
        selectMirror={true}
        events={events}
        select={(info) => {
          const start = info.start; // Date
          const end = info.end; // Date

          const startHour = start.getHours();
          const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60);

          // weekday: Thứ 2 = 0 -> Chủ nhật = 6
          const weekDay = (start.getDay() + 6) % 7;

          setSelectedEvent({
            title: '',
            description: '',
            startHour,
            duration,
            weekDay,
          });

          setOpen(true);
        }}
      />
    </>
  );
};

export default PersionalCalendar;
