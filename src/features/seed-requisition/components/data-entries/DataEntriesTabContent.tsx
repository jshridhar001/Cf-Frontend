import { useMemo, useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { useSeedContracts } from '@/features/seed-contract/api/use-seed-contracts';
import { contractRequestRows } from '@/features/seed-requisition/lib/contract-request-rows';
import { contractRemainders } from '@/features/seed-requisition/lib/requisition-quantity';
import { getApiErrorMessage } from '@/lib/api-client';
import { createSeedRequisitionColumns } from './columns';
import { SeedRequisitionsTable } from './seed-requisitions-table';

export function DataEntriesTabContent() {
  const { data: contracts, isPending, isError, error } = useSeedContracts();
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const rows = useMemo(() => contractRequestRows(contracts ?? []), [contracts]);
  const remainders = useMemo(() => contractRemainders(contracts ?? []), [contracts]);
  const columns = useMemo(() => createSeedRequisitionColumns(remainders), [remainders]);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Data entries</CardTitle>
        <CardDescription className="hidden sm:block">
          Review each seed contract, what was requested against it, and contracts where the farmer
          has not requested material.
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
        {isPending && contracts === undefined ? <DataTableSkeleton /> : null}

        {isError && contracts === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {contracts !== undefined ? (
          <SeedRequisitionsTable
            columns={columns}
            data={rows}
            remainders={remainders}
            onDisplayedRowCountChange={setDisplayedRowCount}
          />
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}
