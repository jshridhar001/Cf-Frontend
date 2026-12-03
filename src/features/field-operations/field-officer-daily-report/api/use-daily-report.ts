import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';
import type {
  DailyReport,
  DailyReportParams,
  DailyReportResponse,
} from '@/features/field-operations/field-officer-daily-report/types';
import apiClient from '@/lib/api-client';
import { dailyReportKeys } from './query-keys';

async function fetchDailyReport(params: DailyReportParams): Promise<DailyReport> {
  const { data } = await apiClient.get<DailyReportResponse>(
    '/v1/field-operations/field-tasks/daily-report',
    { params },
  );
  return data.data;
}

export function dailyReportQueryOptions(params: DailyReportParams) {
  return queryOptions({
    queryKey: dailyReportKeys.list(params),
    queryFn: () => fetchDailyReport(params),
    staleTime: 1000 * 30,
    retry: false,
    placeholderData: keepPreviousData,
  });
}

export function useDailyReport(params: DailyReportParams, enabled = true) {
  return useQuery({ ...dailyReportQueryOptions(params), enabled });
}
