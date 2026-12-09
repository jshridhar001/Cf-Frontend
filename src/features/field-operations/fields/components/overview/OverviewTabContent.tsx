import { RefreshCwIcon } from 'lucide-react';
import { useMemo } from 'react';
import { PageCard, PageCardHeader } from '@/components/page-card';
import { Button } from '@/components/ui/button';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useFieldMaster } from '@/features/field-operations/fields/api/use-field-master';
import { BreakdownTables } from '@/features/field-operations/fields/components/overview/breakdown-tables';
import { MixCharts } from '@/features/field-operations/fields/components/overview/mix-charts';
import { PipelineKpiCards } from '@/features/field-operations/fields/components/overview/pipeline-kpi-cards';
import { StageProgressChart } from '@/features/field-operations/fields/components/overview/stage-progress-chart';
import { computeFieldOverviewAnalytics } from '@/features/field-operations/fields/lib/compute-field-overview-analytics';
import { getApiErrorMessage } from '@/lib/api-client';

function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <Skeleton className="h-36 rounded-4xl" />
        <Skeleton className="h-36 rounded-4xl" />
        <Skeleton className="h-36 rounded-4xl" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <Skeleton className="h-28 rounded-4xl" />
        <Skeleton className="h-28 rounded-4xl" />
        <Skeleton className="h-28 rounded-4xl" />
      </div>
      <Skeleton className="h-72 w-full rounded-4xl" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-4xl" />
        <Skeleton className="h-72 rounded-4xl" />
      </div>
      <Skeleton className="h-80 w-full rounded-4xl" />
    </div>
  );
}

export function OverviewTabContent() {
  const { data, isPending, isError, error, refetch } = useFieldMaster();

  const analytics = useMemo(
    () => (data ? computeFieldOverviewAnalytics(data) : null),
    [data],
  );

  if (isPending && data === undefined) {
    return <OverviewSkeleton />;
  }

  if (isError && data === undefined) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-sm text-destructive">
          {getApiErrorMessage(error, 'Failed to load fields overview.')}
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
    );
  }

  if (!data || !analytics) return null;

  if (data.length === 0) {
    return (
      <PageCard>
        <PageCardHeader>
          <CardTitle>No fields to analyze</CardTitle>
          <CardDescription>
            Register fields to see planted, rouged, and pipeline gap analytics here.
          </CardDescription>
        </PageCardHeader>
      </PageCard>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold tracking-tight">Overview</h2>
        <p className="hidden text-sm text-muted-foreground sm:block">
          Pipeline gaps through rouging, plus area, officer, variety, and size breakdowns.
        </p>
      </div>

      <PipelineKpiCards analytics={analytics} />
      <StageProgressChart analytics={analytics} />
      <MixCharts byVariety={analytics.byVariety} bySize={analytics.bySize} />
      <BreakdownTables
        byDistrict={analytics.byDistrict}
        byVillage={analytics.byVillage}
        byOfficer={analytics.byOfficer}
        byVariety={analytics.byVariety}
        bySize={analytics.bySize}
      />
    </div>
  );
}
