import { RefreshCwIcon } from 'lucide-react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Button } from '@/components/ui/button';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { useDailyReport } from '@/features/field-officer-monitor/daily-report/api/use-daily-report';
import { DailyReportFilters } from '@/features/field-officer-monitor/daily-report/components/daily-report-filters';
import { DailyReportTable } from '@/features/field-officer-monitor/daily-report/components/daily-report-table';
import {
  type DailyReportSearch,
  DEFAULT_TIMEZONE,
  isRangeInvalid,
  resolveFilters,
  toApiParams,
  toSearch,
} from '@/features/field-officer-monitor/daily-report/lib/format-daily-report';
import { getApiErrorMessage } from '@/lib/api-client';

interface ActivityTabProps {
  officerId: string;
  search: DailyReportSearch;
  onSearchChange: (next: DailyReportSearch) => void;
}

export function ActivityTab({ officerId, search, onSearchChange }: ActivityTabProps) {
  const filters = resolveFilters({ ...search, officerId });
  const rangeInvalid = isRangeInvalid(filters);
  const params = toApiParams({ ...filters, officerId });

  const { data, isPending, isError, error, isFetching, refetch } = useDailyReport(
    params,
    !rangeInvalid,
  );

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Activity</CardTitle>
        <CardDescription className="hidden sm:block">
          One row per day. Covers plantation, irrigation, rouging, dehaulming, strip test, and field
          visit.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent className="flex flex-col gap-4 sm:gap-6">
        <DailyReportFilters
          filters={{ ...filters, officerId }}
          hideOfficerSelect
          onChange={(next) => onSearchChange(toSearch({ ...next, officerId }))}
          onClear={() => onSearchChange({ allTime: true, officerId })}
        />

        {rangeInvalid ? null : isPending ? <DataTableSkeleton /> : null}

        {isError && data === undefined ? (
          <div className="flex flex-col items-start gap-3">
            <p role="alert" className="text-sm text-destructive">
              {getApiErrorMessage(error)}
            </p>
            <Button
              type="button"
              variant="outline"
              className="min-h-11 sm:min-h-0"
              onClick={() => void refetch()}
            >
              <RefreshCwIcon data-icon="inline-start" />
              Retry
            </Button>
          </div>
        ) : null}

        {data !== undefined && !rangeInvalid ? (
          <div
            className={isFetching ? 'opacity-60 transition-opacity' : 'transition-opacity'}
            aria-busy={isFetching}
          >
            <DailyReportTable
              rows={data.rows}
              totals={data.totals}
              timezone={DEFAULT_TIMEZONE}
              hideOfficerColumn
            />
          </div>
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}
