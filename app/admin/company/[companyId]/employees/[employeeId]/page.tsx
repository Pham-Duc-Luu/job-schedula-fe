'use client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CalendarProps, SlotInfo } from 'react-big-calendar';
// import 'react-big-calendar/lib/css/react-big-calendar.css';
// const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay });
import {
  useCreateEmployeeBlockedTime,
  useEmployeeBlockedTimes,
} from '@/lib/employee-api/blocked_time';
import { EventSourceInput } from '@fullcalendar/core/index.js';
import viLocale from '@fullcalendar/core/locales/vi';
import interactionPlugin from '@fullcalendar/interaction';
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import { differenceInMinutes } from 'date-fns';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import './calender.css';
import PersionalCalendar from './PersionalCalendar';
const page = () => {
  const { employeeId } = useParams();
  const [eventsData, setEventsData] = useState<CalendarProps['events']>([]);

  const handleSelect = ({ start, end, ...prop }: SlotInfo) => {
    console.log(start);
    console.log(end);
    console.log(prop);

    setEventsData([
      ...(eventsData ?? []),
      {
        start,
        end,
        title: 'Không có tiêu đề',
      },
    ]);

    const slotDom = document.querySelector(
      `[data-slot-start="${start.toISOString()}"]`
    );

    console.log('DOM slot vừa click:', slotDom); // Đây là ref DOM thật
  };
  const [open, setOpen] = useState(false);

  const [events, setEvents] = useState<EventSourceInput | []>([
    {
      id: '1',
      title: 'Họp nhóm',
      start: '2025-12-02T09:00:00',
      end: '2025-12-02T18:00:00',
    },
  ]);

  const [selectedId, setselectedId] = useState<string>();
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const getEmployeeBlockedTime = useEmployeeBlockedTimes(Number(employeeId));
  const createBlockTime = useCreateEmployeeBlockedTime(Number(employeeId));
  const handleSubmit = (data) => {
    createBlockTime.mutate({
      title: data.title,
      description: data.description,

      job_duration: differenceInMinutes(data.endAt, data.startAt) / 60,
    });
  };

  useEffect(() => {
    createBlockTime.data && setOpen(false);
  }, [createBlockTime.data]);

  // useEffect(() => {
  //   getEmployeeBlockedTime.data &&
  //     setEvents(
  //       getEmployeeBlockedTime.data.map((item) => {
  //         return {
  //           id: item.id.toString(),
  //           title: item.title,
  //           start: format(
  //             new Date(item.requested_datetime),
  //             "yyyy-MM-dd'T'HH:mm:ss"
  //           ),
  //           end: format(
  //             addHours(item.requested_datetime, item.job_duration),
  //             "yyyy-MM-dd'T'HH:mm:ss"
  //           ),
  //         };
  //       })
  //     );
  // }, [getEmployeeBlockedTime.data]);
  // console.log(events);

  return (
    <>
      <div className="p-6 w-full">
        <div className=" flex justify-between">
          <h1 className="text-2xl font-bold mb-4">Quản lý nhân viên </h1>
        </div>
        <div>
          <Tabs defaultValue="schedula">
            <TabsList>
              <TabsTrigger value="schedula">Lịch làm việc tuần này</TabsTrigger>
              <TabsTrigger value="personal">lịch cá nhân</TabsTrigger>
              {/* <TabsTrigger value="Moving-time">
                Sắp xêp thời gian di chuyên
              </TabsTrigger> */}
            </TabsList>
            <TabsContent value="schedula">
              <FullCalendar
                plugins={[timeGridPlugin, interactionPlugin]}
                initialView="timeGridWeek"
                locale={viLocale}
                eventOverlap={false}
                slotDuration="01:00:00"
                snapDuration="01:00:00"
                slotMinTime="06:00:00"
                slotMaxTime="22:00:00"
                selectable={true}
                select={(info) => {
                  const id = (events as []).length;

                  setSelectedEvent({
                    id,
                    start: info.start,
                    end: info.end,
                  });
                  setOpen(true);
                }}
                // eventClick={(info )}
                selectMirror={true}
                events={events}
              />
            </TabsContent>
            <TabsContent value="personal">
              <PersionalCalendar></PersionalCalendar>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
};

// function renderEventContent(eventInfo: ) {
//   return (
//     <div className="p-1 rounded-md bg-blue-500 text-white text-xs font-medium">
//       <div>{eventInfo.timeText}</div>
//       <div>{eventInfo.event.title}</div>
//     </div>
//   );
// }

export default page;
