'use client';

import {
  Button,
  DatePicker,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Textarea,
  TimeInput,
} from '@heroui/react';
import { CalendarDate, CalendarDateTime, Time } from '@internationalized/date';
import { useEffect, useState } from 'react';

const EventOptions = [{ key: 'personal', label: 'Công việc riêng' }];

function dateToCalendarDateTime(date: Date) {
  return new CalendarDateTime(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate()
  );
}
export function weekdayToCalendarDate(weekday: number): CalendarDate {
  const today = new Date();

  const todayJsDay = today.getDay(); // 0 (Sun) -> 6
  const targetJsDay = (weekday + 1) % 7;

  const diff = targetJsDay - todayJsDay;
  const targetDate = new Date(today);
  targetDate.setDate(today.getDate() + diff);

  return new CalendarDate(
    targetDate.getFullYear(),
    targetDate.getMonth() + 1,
    targetDate.getDate()
  );
}

export function calendarDateToWeekday(date: CalendarDate): number {
  const jsDate = new Date(date.year, date.month - 1, date.day);
  return (jsDate.getDay() + 6) % 7;
}

export default function EmployeeSchedulaForm({
  id,
  open = true,
  title,
  description,
  isLoading = false,
  weekday,
  onSubmit,
  startHour,
  onClose,
  duration,
}: {
  id?: number;
  open: boolean;
  startHour: number;
  duration: number;
  weekday: number;
  title: string;
  description: string;
  isLoading: boolean;
  onSubmit?: (value: {
    startHour: number;
    title: string;
    description: string;
    id?: number;
    weekday: number;
    duration: number;
  }) => void;
  onClose?: () => void;
}) {
  const [form, setForm] = useState({
    id,
    title,
    type: EventOptions[0].key,
    description,
    weekday,
    startHour,
    duration,
  });

  const [end, setEnd] = useState(new Time(form.startHour + form.duration));

  useEffect(() => {
    setForm({
      id,
      title,
      type: EventOptions[0].key,
      description,
      weekday,
      startHour,
      duration,
    });
  }, [id, title, description, startHour, weekday, duration]);

  useEffect(() => {
    setEnd(new Time(startHour + duration));
  }, [startHour, duration]);

  const submit = () => {
    onSubmit?.({ ...form, duration: end.hour - form.startHour });
  };

  return (
    <Modal isOpen={open} onOpenChange={onClose} size="md">
      <ModalContent>
        {(onCloseModal) => (
          <>
            <ModalHeader className="text-lg font-semibold">
              Lịch trình
            </ModalHeader>

            <ModalBody className="gap-4">
              <Input
                required
                label="Tiêu đề"
                variant="underlined"
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
              />

              <DatePicker
                label="Thời gian"
                value={weekdayToCalendarDate(form.weekday)}
                onChange={(date) => {
                  if (!date) return;
                  setForm({ ...form, weekday: calendarDateToWeekday(date) });
                }}
              />
              <div className=" flex gap-4">
                <TimeInput
                  label="Từ"
                  onChange={(e) => {
                    if (e?.hour) {
                      e.hour >= end.hour && setEnd(new Time(e.hour + 1));
                      setForm({ ...form, startHour: e.hour });
                    }
                  }}
                  endContent="giờ"
                  granularity="hour"
                  hourCycle={24}
                  value={new Time(form.startHour)}
                  minValue={new Time(6)}
                  maxValue={new Time(22)}
                />
                <TimeInput
                  label="Đến"
                  granularity="hour"
                  hourCycle={24}
                  onChange={(e) => {
                    e && setEnd(e);
                  }}
                  value={end}
                  endContent="giờ"
                  minValue={new Time(6)}
                  maxValue={new Time(22)}
                />
              </div>

              <Textarea
                label="Mô tả"
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
              />
            </ModalBody>

            <ModalFooter>
              <Button
                variant="bordered"
                onPress={onCloseModal}
                isDisabled={isLoading}>
                Hủy
              </Button>
              <Button color="primary" onPress={submit} isLoading={isLoading}>
                Lưu
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
