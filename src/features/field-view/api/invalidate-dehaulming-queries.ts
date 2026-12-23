import type { QueryClient } from '@tanstack/react-query';
import { cfReportKeys } from '@/features/cf-report/api/query-keys';
import { fieldOfficerMonitorKeys } from '@/features/field-officer-monitor/api/query-keys';
import { dehaulmingKeys as dehaulmingReportKeys } from '@/features/field-operations/dehaulming/api/query-keys';
import { fieldTaskKeys } from '@/features/field-operations/field-task/api/query-keys';
import { dehaulmingKeys } from '@/features/field-view/api/query-keys';
import { taskManagerKeys } from '@/features/task-manager/api/query-keys';

/** Saving a dehaulming also creates, moves or removes the field's later tasks. */
export async function invalidateDehaulmingQueries(queryClient: QueryClient) {
  await Promise.all(
    [
      dehaulmingKeys.all,
      dehaulmingReportKeys.all,
      fieldTaskKeys.all,
      taskManagerKeys.all,
      fieldOfficerMonitorKeys.all,
      cfReportKeys.all,
    ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  );
}
