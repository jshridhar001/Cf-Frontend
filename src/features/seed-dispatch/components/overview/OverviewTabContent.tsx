import { Link } from '@tanstack/react-router';
import { PlusIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSeedSizes } from '@/features/master/api/use-seed-sizes';
import { useSeedContracts } from '@/features/seed-contract/api/use-seed-contracts';
import { useSeedDispatches } from '@/features/seed-dispatch/api/use-seed-dispatches';
import { DispatchOverviewTable } from '@/features/seed-dispatch/components/overview/dispatch-overview-tables';
import { DispatchSummaryCards } from '@/features/seed-dispatch/components/overview/dispatch-summary-cards';
import { computeDispatchOverviewSummary } from '@/features/seed-dispatch/lib/dispatch-summary';
import {
  ALL_GENERATIONS,
  dispatchOverviewTotals,
  type GenerationFilter,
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
  const {
    data: seedSizes,
    isPending: seedSizesPending,
    isError: seedSizesError,
    error: seedSizesLoadError,
  } = useSeedSizes();
  const [generationId, setGenerationId] = useState<GenerationFilter>(ALL_GENERATIONS);
  const [includeInTransit, setIncludeInTransit] = useState(false);

  const summary = useMemo(
    () =>
      contracts && dispatches && seedSizes
        ? computeDispatchOverviewSummary(contracts, dispatches, seedSizes, includeInTransit)
        : null,
    [contracts, dispatches, seedSizes, includeInTransit],
  );
  const totals = useMemo(
    () =>
      contracts && dispatches && seedSizes
        ? dispatchOverviewTotals(contracts, dispatches, seedSizes, includeInTransit)
        : null,
    [contracts, dispatches, seedSizes, includeInTransit],
  );
  const generations = useMemo(
    () => (totals ? overviewGenerations(totals.sizeColumns) : []),
    [totals],
  );
  const selectedGenerationId =
    generationId === ALL_GENERATIONS ||
    generations.some((generation) => generation.id === generationId)
      ? generationId
      : ALL_GENERATIONS;

  const loading =
    (contractsPending && contracts === undefined) ||
    (dispatchesPending && dispatches === undefined) ||
    (seedSizesPending && seedSizes === undefined);

  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight">Overview</h2>
          <p className="hidden text-sm text-muted-foreground sm:block">
            Contracted, requested, dispatched, and awaiting seed quantities for the season.
          </p>
        </div>
        <Button type="button" asChild aria-label="Add dispatch">
          <Link to="/seed_dispatch/create">
            <PlusIcon />
            <span className="hidden sm:inline">Add Dispatch</span>
          </Link>
        </Button>
      </div>

      {loading ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            <Skeleton className="h-32 w-full rounded-4xl" />
            <Skeleton className="h-32 w-full rounded-4xl" />
            <Skeleton className="h-32 w-full rounded-4xl" />
            <Skeleton className="h-32 w-full rounded-4xl" />
          </div>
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

      {seedSizesError && seedSizes === undefined ? (
        <p className="text-sm text-destructive">
          {getApiErrorMessage(seedSizesLoadError, 'Failed to load seed sizes.')}
        </p>
      ) : null}

      {summary && totals ? (
        <>
          <DispatchSummaryCards summary={summary} />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {generations.length > 0 ? (
              <Tabs value={selectedGenerationId} onValueChange={setGenerationId}>
                <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
                  <TabsTrigger value={ALL_GENERATIONS} className="shrink-0">
                    All
                  </TabsTrigger>
                  {generations.map((generation) => (
                    <TabsTrigger key={generation.id} value={generation.id} className="shrink-0">
                      {generation.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            ) : null}
            <div className="flex items-center gap-2">
              <Switch
                id="include-in-transit"
                checked={includeInTransit}
                onCheckedChange={setIncludeInTransit}
              />
              <Label htmlFor="include-in-transit">Include In-Transit</Label>
            </div>
          </div>
          <DispatchOverviewTable
            title="By farmer"
            nameHeader="Farmer"
            description="Contracted, requested, and dispatched quantities for each farmer."
            rows={totals.byFarmer}
            sizeColumns={totals.sizeColumns}
            generationId={selectedGenerationId}
          />
          <DispatchOverviewTable
            title="By family"
            nameHeader="Family"
            description="Contracted, requested, and dispatched quantities for each family."
            rows={totals.byFamily}
            sizeColumns={totals.sizeColumns}
            generationId={selectedGenerationId}
            pinLastRowId="no-family"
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
