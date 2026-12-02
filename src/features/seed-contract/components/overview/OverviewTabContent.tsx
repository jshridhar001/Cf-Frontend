import { useMemo } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useSeedContracts } from '@/features/seed-contract/api/use-seed-contracts';
import { ExtraBagsByStation } from '@/features/seed-contract/components/overview/extra-bags-by-station';
import { KpiStrip } from '@/features/seed-contract/components/overview/kpi-strip';
import { NeedsAttention } from '@/features/seed-contract/components/overview/needs-attention';
import { StationAcresChart } from '@/features/seed-contract/components/overview/station-acres-chart';
import { VarietyAcresChart } from '@/features/seed-contract/components/overview/variety-acres-chart';
import { computeSeedContractAnalytics } from '@/features/seed-contract/lib/compute-seed-contract-analytics';
import {
  varietyChartConfig,
  varietyColorMap,
  varietyKeyMap,
} from '@/features/seed-contract/lib/variety-color';
import { getApiErrorMessage } from '@/lib/api-client';

const SKELETON_KEYS = ['contracts', 'acres', 'dispatched', 'farmers', 'bags', 'bags-dispatched'];

function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {SKELETON_KEYS.map((key) => (
          <Skeleton key={key} className="h-28 rounded-4xl" />
        ))}
      </div>
      <Skeleton className="h-80 w-full rounded-4xl" />
    </div>
  );
}

export function OverviewTabContent() {
  const { data: contracts, isPending, isError, error } = useSeedContracts();

  const analytics = useMemo(
    () => (contracts ? computeSeedContractAnalytics(contracts) : null),
    [contracts],
  );
  const varietyNames = useMemo(
    () => analytics?.varieties.map((variety) => variety.name) ?? [],
    [analytics],
  );
  const colors = useMemo(() => varietyColorMap(varietyNames), [varietyNames]);
  const varietyKeys = useMemo(() => varietyKeyMap(varietyNames), [varietyNames]);
  const chartConfig = useMemo(() => varietyChartConfig(varietyKeys, colors), [varietyKeys, colors]);

  if (isPending && contracts === undefined) return <OverviewSkeleton />;

  if (isError && contracts === undefined) {
    return (
      <p className="text-sm text-destructive">
        {getApiErrorMessage(error, 'Failed to load seed contracts.')}
      </p>
    );
  }

  if (!analytics) return null;

  if (analytics.totals.contracts + analytics.totals.rejected === 0) {
    return (
      <PageCard>
        <PageCardHeader>
          <CardTitle>No seed contracts to analyze</CardTitle>
          <CardDescription>Rejected contracts are left out of the totals.</CardDescription>
        </PageCardHeader>
        <PageCardContent>
          <p className="text-sm text-muted-foreground">
            Add seed contracts under Data entries to see the dashboard.
          </p>
        </PageCardContent>
      </PageCard>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <KpiStrip analytics={analytics} />
      <StationAcresChart
        stations={analytics.stations}
        varietyNames={varietyNames}
        varietyKeys={varietyKeys}
        chartConfig={chartConfig}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <VarietyAcresChart varieties={analytics.varieties} colors={colors} />
        <ExtraBagsByStation
          stations={analytics.extraBagStations}
          top={analytics.topExtraBagStation}
        />
      </div>
      <NeedsAttention findings={analytics.attention} />
    </div>
  );
}
