import { useMemo, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSeedContracts } from '@/features/seed-contract/api/use-seed-contracts';
import { useSeedDispatches } from '@/features/seed-dispatch/api/use-seed-dispatches';
import { DispatchOverviewTable } from '@/features/seed-dispatch/components/overview/dispatch-overview-tables';
import {
  dispatchOverviewTotals,
  overviewGenerations,
} from '@/features/seed-dispatch/lib/overview-totals';
import { getApiErrorMessage } from '@/lib/api-client';

export function OverviewTabContent() {
  const {
    data: contracts,
    isPending: contractsPending,
    isError: contractsError,
    error: contractsLoadError,
  } = useSeedContracts();
  const {
    data: dispatches,
    isPending: dispatchesPending,
    isError: dispatchesError,
    error: dispatchesLoadError,
  } = useSeedDispatches();

  const totals = useMemo(
    () => (contracts && dispatches ? dispatchOverviewTotals(contracts, dispatches) : null),
    [contracts, dispatches],
  );
  const generations = useMemo(
    () => (totals ? overviewGenerations(totals.sizeColumns) : []),
    [totals],
  );
  const [generationId, setGenerationId] = useState<string | null>(null);
  const selectedGenerationId = generations.some((generation) => generation.id === generationId)
    ? generationId
    : (generations[0]?.id ?? null);

  const loading =
    (contractsPending && contracts === undefined) ||
    (dispatchesPending && dispatches === undefined);

  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      {loading ? (
        <>
          <Skeleton className="h-64 w-full rounded-4xl" />
          <Skeleton className="h-64 w-full rounded-4xl" />
          <Skeleton className="h-64 w-full rounded-4xl" />
        </>
      ) : null}

      {contractsError && contracts === undefined ? (
        <p className="text-sm text-destructive">
          {getApiErrorMessage(contractsLoadError, 'Failed to load seed contracts.')}
        </p>
      ) : null}

      {dispatchesError && dispatches === undefined ? (
        <p className="text-sm text-destructive">
          {getApiErrorMessage(dispatchesLoadError, 'Failed to load seed dispatches.')}
        </p>
      ) : null}

      {totals ? (
        <>
          {generations.length > 0 && selectedGenerationId ? (
            <Tabs value={selectedGenerationId} onValueChange={setGenerationId}>
              <TabsList className="w-full sm:w-fit">
                {generations.map((generation) => (
                  <TabsTrigger key={generation.id} value={generation.id}>
                    {generation.name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          ) : null}
          <DispatchOverviewTable
            title="By farmer"
            nameHeader="Farmer"
            description="Contracted, requested, and dispatched quantities for each farmer."
            rows={totals.byFarmer}
            sizeColumns={totals.sizeColumns}
            generationId={selectedGenerationId}
          />
          <DispatchOverviewTable
            title="By station"
            nameHeader="Station"
            description="Contracted, requested, and dispatched quantities for each station."
            rows={totals.byStation}
            sizeColumns={totals.sizeColumns}
            generationId={selectedGenerationId}
          />
          <DispatchOverviewTable
            title="By variety"
            nameHeader="Variety"
            description="Contracted, requested, and dispatched quantities for each variety."
            rows={totals.byVariety}
            sizeColumns={totals.sizeColumns}
            generationId={selectedGenerationId}
          />
        </>
      ) : null}
    </div>
  );
}
