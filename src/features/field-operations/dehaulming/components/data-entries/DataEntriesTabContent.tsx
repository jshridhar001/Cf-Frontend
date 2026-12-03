import { useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { useDehaulmings } from '@/features/field-operations/dehaulming/api/use-dehaulmings';
import { getApiErrorMessage } from '@/lib/api-client';
import { columns } from './columns';
import { DehaulmingsTable } from './dehaulmings-table';

export function DataEntriesTabContent() {
  const { data: dehaulmings, isPending, isError, error } = useDehaulmings();
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Data entries</CardTitle>
        <CardDescription className="hidden sm:block">
          Review dehaulming records for grower fields.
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
        {isPending && dehaulmings === undefined ? <DataTableSkeleton /> : null}

        {isError && dehaulmings === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {dehaulmings !== undefined ? (
          <DehaulmingsTable
            columns={columns}
            data={dehaulmings}
            onDisplayedRowCountChange={setDisplayedRowCount}
          />
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}
