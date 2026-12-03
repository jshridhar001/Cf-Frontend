import { useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { useColdStorageGatePasses } from '@/features/cold-storage/api/use-cold-storage-gate-passes';
import { getApiErrorMessage } from '@/lib/api-client';
import { columns } from './columns';
import { GatePassesTable } from './gate-passes-table';

export function DataEntriesTabContent() {
  const { data: gatePasses, isPending, isError, error } = useColdStorageGatePasses();
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Data entries</CardTitle>
        <CardDescription className="hidden sm:block">
          Review cold storage gate passes by facility, variety, generation, and size.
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
        {isPending && gatePasses === undefined ? <DataTableSkeleton /> : null}

        {isError && gatePasses === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {gatePasses !== undefined ? (
          <GatePassesTable
            columns={columns}
            data={gatePasses}
            onDisplayedRowCountChange={setDisplayedRowCount}
          />
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}
