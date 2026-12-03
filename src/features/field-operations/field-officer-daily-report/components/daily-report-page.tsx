import { RefreshCwIcon } from 'lucide-react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Button } from '@/components/ui/button';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { useMe } from '@/features/auth/api/use-me';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';
import { useDailyReport } from '@/features/field-operations/field-officer-daily-report/api/use-daily-report';
import { DailyReportFilters } from '@/features/field-operations/field-officer-daily-report/components/daily-report-filters';
import { DailyReportTable } from '@/features/field-operations/field-officer-daily-report/components/daily-report-table';
import {
  type DailyReportSearch,
  DEFAULT_TIMEZONE,
  isRangeInvalid,
  resolveFilters,
  toApiParams,
  toSearch,
} from '@/features/field-operations/field-officer-daily-report/lib/format-daily-report';
import { getApiErrorMessage } from '@/lib/api-client';
import { getHttpStatusFromError } from '@/lib/http-error';

interface DailyReportPageProps {
  search: DailyReportSearch;
  onSearchChange: (next: DailyReportSearch) => void;
}

export function DailyReportPage({ search, onSearchChange }: DailyReportPageProps) {
  const { data: me, isPending: mePending } = useMe();
  const allowed = canAccessAdminRoutes(me?.user.role);

  const filters = resolveFilters(search);
  const rangeInvalid = isRangeInvalid(filters);
  const params = toApiParams(filters);

  const { data, isPending, isError, error, isFetching, refetch } = useDailyReport(
    params,
    allowed && !rangeInvalid,
  );

  const forbidden = !allowed && !mePending ? true : getHttpStatusFromError(error) === 403;

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight sm:text-3xl">
        Field officer daily report
      </h1>

      <PageCard>
        <PageCardHeader>
          <CardTitle>Daily activity</CardTitle>
          <CardDescription className="hidden sm:block">
            One row per officer per day, newest first. Covers plantation, irrigation, rouging,
            dehaulming, strip test, and field visit.
          </CardDescription>
        </PageCardHeader>
        <PageCardContent className="flex flex-col gap-4 sm:gap-6">
          {forbidden ? (
            <p role="alert" className="text-sm text-destructive">
              You don't have access to this report.
            </p>
          ) : (
            <>
              <DailyReportFilters
                filters={filters}
                onChange={(next) => onSearchChange(toSearch(next))}
                onClear={() => onSearchChange({ allTime: true })}
              />

              {rangeInvalid ? null : isPending || mePending ? <DataTableSkeleton /> : null}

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
                  />
                </div>
              ) : null}
            </>
          )}
        </PageCardContent>
      </PageCard>
    </div>
  );
}
