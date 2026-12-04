import { useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { useFieldVisits } from '@/features/field-operations/field-visit/api/use-field-visits';
import { getApiErrorMessage } from '@/lib/api-client';
import { columns } from './columns';
import { FieldVisitsTable } from './field-visits-table';

export function DataEntriesTabContent() {
  const { data: fieldVisits, isPending, isError, error } = useFieldVisits();
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Data entries</CardTitle>
        <CardDescription className="hidden sm:block">
          Review field visits and observations for grower fields.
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
        {isPending && fieldVisits === undefined ? <DataTableSkeleton /> : null}

        {isError && fieldVisits === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {fieldVisits !== undefined ? (
          <FieldVisitsTable
            columns={columns}
            data={fieldVisits}
            onDisplayedRowCountChange={setDisplayedRowCount}
          />
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}
