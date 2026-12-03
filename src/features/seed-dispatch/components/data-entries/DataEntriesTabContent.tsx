import { useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { useSeedDispatches } from '@/features/seed-dispatch/api/use-seed-dispatches';
import { getApiErrorMessage } from '@/lib/api-client';
import { columns } from './columns';
import { SeedDispatchesTable } from './seed-dispatches-table';

export function DataEntriesTabContent() {
  const { data: dispatches, isPending, isError, error } = useSeedDispatches();
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Data entries</CardTitle>
        <CardDescription className="hidden sm:block">
          Review seed dispatches and the farmer stops on each load.
        </CardDescription>
        {displayedRowCount !== null ? (
          <CardAction>
            <Badge variant="secondary" className="tabular-nums">
              Total {displayedRowCount} {rowLabel}
            </Badge>
          </CardAction>
        ) : null}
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
          />
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}
