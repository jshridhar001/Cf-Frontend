import { useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { useFieldTasks } from '@/features/field-operations/field-task/api/use-field-tasks';
import { getApiErrorMessage } from '@/lib/api-client';
import { columns } from './columns';
import { FieldTasksTable } from './field-tasks-table';

export function DataEntriesTabContent() {
  const { data: fieldTasks, isPending, isError, error } = useFieldTasks();
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Data entries</CardTitle>
        <CardDescription className="hidden sm:block">
          Review tasks assigned to field officers, ordered by due date.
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
        {isPending && fieldTasks === undefined ? <DataTableSkeleton /> : null}

        {isError && fieldTasks === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {fieldTasks !== undefined ? (
          <FieldTasksTable
            columns={columns}
            data={fieldTasks}
            onDisplayedRowCountChange={setDisplayedRowCount}
          />
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}
