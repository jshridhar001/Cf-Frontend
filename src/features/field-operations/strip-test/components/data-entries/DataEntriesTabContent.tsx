import { useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { useStripTestGroups } from '@/features/field-operations/strip-test/api/use-strip-test-groups';
import type { StripTestType } from '@/features/field-operations/strip-test/types';
import { getApiErrorMessage } from '@/lib/api-client';
import { columns } from './columns';
import { StripTestsTable } from './strip-tests-table';

export function DataEntriesTabContent({
  type,
  description,
}: {
  type: StripTestType;
  description: string;
}) {
  const { data: groups, isPending, isError, error } = useStripTestGroups();
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Data entries</CardTitle>
        <CardDescription className="hidden sm:block">{description}</CardDescription>
        {displayedRowCount !== null ? (
          <CardAction>
            <Badge variant="secondary" className="tabular-nums">
              Total {displayedRowCount} {rowLabel}
            </Badge>
          </CardAction>
        ) : null}
      </PageCardHeader>
      <PageCardContent>
        {isPending && groups === undefined ? <DataTableSkeleton /> : null}

        {isError && groups === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {groups !== undefined ? (
          <StripTestsTable
            columns={columns}
            data={groups}
            type={type}
            onDisplayedRowCountChange={setDisplayedRowCount}
          />
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}
