import { queryOptions, useQuery } from '@tanstack/react-query';
import { attendanceKeys } from '@/features/field-officer-attendance/api/query-keys';
import type {
  AttendanceListResponse,
  FieldOfficerAttendance,
  ListAttendanceParams,
} from '@/features/field-officer-attendance/types';
import apiClient from '@/lib/api-client';

async function fetchAttendances(params?: ListAttendanceParams): Promise<FieldOfficerAttendance[]> {
  const { data } = await apiClient.get<AttendanceListResponse>('/v1/field-officer-attendance', {
    params,
  });
  return data.data;
}

export function attendancesQueryOptions(params?: ListAttendanceParams) {
  return queryOptions({
    queryKey: attendanceKeys.list(params),
    queryFn: () => fetchAttendances(params),
    staleTime: 1000 * 30,
    retry: false,
  });
}

export function useAttendances(params?: ListAttendanceParams) {
  return useQuery(attendancesQueryOptions(params));
}
