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
import { useSeedSizes } from '@/features/master/api/use-seed-sizes';
import { useSeedDispatches } from '@/features/seed-dispatch/api/use-seed-dispatches';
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
  const {
    data: fields,
    isPending: fieldsPending,
    isError: fieldsError,
    error: fieldsLoadError,
    refetch: refetchFields,
  } = useFieldMaster();
  const {
    data: dispatches,
    isPending: dispatchesPending,
    isError: dispatchesError,
    error: dispatchesLoadError,
    refetch: refetchDispatches,
  } = useSeedDispatches();
  const {
    data: seedSizes,
    isPending: seedSizesPending,
    isError: seedSizesError,
    error: seedSizesLoadError,
    refetch: refetchSeedSizes,
  } = useSeedSizes();

  const analytics = useMemo(
    () =>
      fields
        ? computeFieldOverviewAnalytics(fields, {
            dispatches,
            seedSizes,
          })
        : null,
    [dispatches, fields, seedSizes],
  );

  const loading =
    (fieldsPending && fields === undefined) ||
    (dispatchesPending && dispatches === undefined) ||
    (seedSizesPending && seedSizes === undefined);

  if (loading) {
    return <OverviewSkeleton />;
  }

  const loadError =
    (fieldsError && fields === undefined && fieldsLoadError) ||
    (dispatchesError && dispatches === undefined && dispatchesLoadError) ||
    (seedSizesError && seedSizes === undefined && seedSizesLoadError) ||
    null;

  if (loadError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p role="alert" className="text-sm text-destructive">
          {getApiErrorMessage(loadError, 'Failed to load fields overview.')}
        </p>
        <Button
          type="button"
          variant="outline"
          className="min-h-11 sm:min-h-0"
          onClick={() => {
            void refetchFields();
            void refetchDispatches();
            void refetchSeedSizes();
          }}
        >
          <RefreshCwIcon data-icon="inline-start" />
          Retry
        </Button>
      </div>
    );
  }

  if (!fields || !analytics) return null;

  if (fields.length === 0) {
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
          Pipeline gaps through rouging, plus station, officer, and variety (size-wise) breakdowns.
        </p>
      </div>

      <PipelineKpiCards analytics={analytics} />
      <StageProgressChart analytics={analytics} />
      <MixCharts byVariety={analytics.byVariety} bySize={analytics.bySize} />
      <BreakdownTables
        byStation={analytics.byStation}
        byOfficer={analytics.byOfficer}
        byVarietySizes={analytics.byVarietySizes}
      />
    </div>
  );
}
