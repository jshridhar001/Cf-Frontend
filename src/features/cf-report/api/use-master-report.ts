import { queryOptions, useQuery } from '@tanstack/react-query';
import type { CfMasterReport, CfMasterReportResponse } from '@/features/cf-report/types';
import apiClient from '@/lib/api-client';
import { cfReportKeys } from './query-keys';

// The report covers every farmer, so it can take far longer than the default request timeout.
const MASTER_REPORT_TIMEOUT_MS = 60_000;

async function fetchMasterReport(): Promise<CfMasterReport> {
  const { data } = await apiClient.get<CfMasterReportResponse>('/v1/dashboard/master-report', {
    timeout: MASTER_REPORT_TIMEOUT_MS,
  });
  return data.data;
}

export function masterReportQueryOptions() {
  return queryOptions({
    queryKey: cfReportKeys.masterReport(),
    queryFn: fetchMasterReport,
    staleTime: 1000 * 60,
    retry: false,
  });
}

export function useMasterReport() {
  return useQuery(masterReportQueryOptions());
}
