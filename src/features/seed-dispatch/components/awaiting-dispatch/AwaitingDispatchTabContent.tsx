import { Link } from '@tanstack/react-router';
import { PlusIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { useSeedSizes } from '@/features/master/api/use-seed-sizes';
import { useSeedContracts } from '@/features/seed-contract/api/use-seed-contracts';
import { useSeedDispatches } from '@/features/seed-dispatch/api/use-seed-dispatches';
import { AwaitingDispatchTable } from '@/features/seed-dispatch/components/awaiting-dispatch/awaiting-dispatch-table';
import { createAwaitingDispatchColumns } from '@/features/seed-dispatch/components/awaiting-dispatch/columns';
import { buildAwaitingLots } from '@/features/seed-dispatch/lib/awaiting-lots';
import { getApiErrorMessage } from '@/lib/api-client';

export function AwaitingDispatchTabContent() {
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
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);

  const lots = useMemo(
    () =>
      contracts && dispatches && seedSizes
        ? buildAwaitingLots(contracts, dispatches, seedSizes)
        : [],
    [contracts, dispatches, seedSizes],
  );
  const columns = useMemo(() => createAwaitingDispatchColumns(), []);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';
  const loading =
    (contractsPending && contracts === undefined) ||
    (dispatchesPending && dispatches === undefined) ||
    (seedSizesPending && seedSizes === undefined);
  const ready = contracts !== undefined && dispatches !== undefined && seedSizes !== undefined;

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Awaiting Dispatch</CardTitle>
        <CardDescription className="hidden sm:block">
          Approved seed requisitions that still need dispatch, and lots already fulfilled.
        </CardDescription>
        <CardAction className="flex items-center gap-2">
          {displayedRowCount !== null ? (
            <Badge variant="secondary" className="tabular-nums">
              Total {displayedRowCount} {rowLabel}
            </Badge>
          ) : null}
          <Button type="button" asChild aria-label="Add dispatch">
            <Link to="/seed_dispatch/create">
              <PlusIcon />
              <span className="hidden sm:inline">Add Dispatch</span>
            </Link>
          </Button>
        </CardAction>
      </PageCardHeader>
      <PageCardContent>
        {loading ? <DataTableSkeleton /> : null}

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

        {ready ? (
          <AwaitingDispatchTable
            columns={columns}
            data={lots}
            onDisplayedRowCountChange={setDisplayedRowCount}
          />
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}
