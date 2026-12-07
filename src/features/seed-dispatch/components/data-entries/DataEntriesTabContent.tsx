import { Link } from '@tanstack/react-router';
import { PlusIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { useSeedDispatches } from '@/features/seed-dispatch/api/use-seed-dispatches';
import { createSeedDispatchColumns } from '@/features/seed-dispatch/components/data-entries/columns';
import { NullifySeedDispatchDialog } from '@/features/seed-dispatch/components/data-entries/nullify-seed-dispatch-dialog';
import { SeedDispatchesTable } from '@/features/seed-dispatch/components/data-entries/seed-dispatches-table';
import type { SeedDispatch } from '@/features/seed-dispatch/types';
import { getApiErrorMessage } from '@/lib/api-client';

export function DataEntriesTabContent() {
  const { data: dispatches, isPending, isError, error } = useSeedDispatches();
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const [nullifyingDispatch, setNullifyingDispatch] = useState<SeedDispatch | null>(null);
  const columns = useMemo(() => createSeedDispatchColumns({ withActions: true }), []);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Data entries</CardTitle>
        <CardDescription className="hidden sm:block">
          Review seed dispatches and the farmer stops on each load.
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
        {isPending && dispatches === undefined ? <DataTableSkeleton /> : null}

        {isError && dispatches === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {dispatches !== undefined ? (
          <SeedDispatchesTable
            columns={columns}
            data={dispatches}
            onDisplayedRowCountChange={setDisplayedRowCount}
            onNullify={setNullifyingDispatch}
          />
        ) : null}
      </PageCardContent>

      <NullifySeedDispatchDialog
        dispatch={nullifyingDispatch}
        open={nullifyingDispatch !== null}
        onOpenChange={(open) => {
          if (!open) setNullifyingDispatch(null);
        }}
      />
    </PageCard>
  );
}
