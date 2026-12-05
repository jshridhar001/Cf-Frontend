import type { ListAttendanceParams } from '@/features/field-officer-attendance/types';

export const attendanceKeys = {
  all: ['field-officer-attendance'] as const,
  lists: () => [...attendanceKeys.all, 'list'] as const,
  list: (params?: ListAttendanceParams) => [...attendanceKeys.lists(), params ?? {}] as const,
  details: () => [...attendanceKeys.all, 'detail'] as const,
  detail: (id: string) => [...attendanceKeys.details(), id] as const,
};
