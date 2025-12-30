import { AxiosError } from 'axios';
import { clsx, type ClassValue } from 'clsx';
import { toast } from 'react-toastify';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Định dạng giờ và phút thành chuỗi "HH:MM".
 * @param hour Giá trị giờ (0-23).
 * @param minute Giá trị phút (0-59).
 * @returns Chuỗi thời gian đã định dạng (ví dụ: "09:05").
 */
export function formatTime(hour: number, minute: number): string {
  // Thêm số 0 vào trước nếu giá trị nhỏ hơn 10
  const formattedHour = hour.toString().padStart(2, '0');
  const formattedMinute = minute.toString().padStart(2, '0');

  return `${formattedHour}:${formattedMinute}`;
}

// Ví dụ sử dụng:
// const timeString = formatTime(9, 5); // "09:05"
// console.log(timeString)

export function formatEventRange(startAt: Date, endAt: Date) {
  const dayFormatter = new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const timeFormatter = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const day = dayFormatter.format(startAt); // "thứ bảy, 29 tháng 11"
  const startTime = timeFormatter.format(startAt); // "4:00 PM"
  const endTime = timeFormatter.format(endAt); // "6:00 PM"

  return `${day} — ${startTime} - ${endTime}`;
}

export const handleMutationError = (err: AxiosError<any>) => {
  if (err?.response?.data?.detail) {
    toast.error(`Có lỗi: ${err.response.data.detail}`);
  } else {
    toast.error('Đã có lỗi xảy ra!!');
  }
};

export const convertHourDuration = (durationInHours: number) => {
  const hour = Math.floor(durationInHours);
  const minute = Math.round((durationInHours - hour) * 60);

  return { hour, minute };
};

export const convertHourMinuteToHour = ({
  hour,
  minute,
}: {
  hour: number;
  minute: number;
}): number => {
  const totalHour = hour + minute / 60;

  return Math.round(totalHour * 10) / 10;
};

export const WEEKDAY_MAP: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

const getDateOfThisWeek = (weekday: string, hour: number): Date => {
  const now = new Date();
  const today = now.getDay();

  const targetDay = WEEKDAY_MAP[weekday];
  const diff = targetDay - today;

  const date = new Date(now);
  date.setDate(now.getDate() + diff);
  date.setHours(hour, 0, 0, 0);

  return date;
};

const parseSchedulaTime = (value: string): Date => {
  const [weekday, hourStr] = value.split('-');
  const hour = Number(hourStr);

  return getDateOfThisWeek(weekday, hour);
};
export const normalizeSchedulaEmployee = (input: {
  employee_id: string;
  jobs: {
    job_id: string;
    location_id: string;
    start: string;
    end: string;
  }[];
}) => {
  return {
    employeeId: Number(input.employee_id.replace('em_', '')),

    jobs: input.jobs.map((job) => ({
      jobId: Number(job.job_id.replace('jo_', '')),
      locationId: Number(job.location_id.replace('lo_fa_', '')),

      start: parseSchedulaTime(job.start),
      end: parseSchedulaTime(job.end),
    })),
  };
};

export function getDateFromWeekday(
  weekday: number,
  startHour: number,
  baseDate: Date = new Date()
): Date {
  const date = new Date(baseDate);

  // JS: CN=0 → T7=6  → convert về Thứ 2=0
  const jsWeekday = (date.getDay() + 6) % 7;

  // Số ngày cần cộng / trừ
  const diff = weekday - jsWeekday;

  date.setDate(date.getDate() + diff);
  date.setHours(startHour, 0, 0, 0);

  return date;
}
