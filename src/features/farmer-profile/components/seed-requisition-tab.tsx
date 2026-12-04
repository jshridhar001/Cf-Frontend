import { useMemo, useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { SAMPLE_CONTRACTS } from '@/features/farmer-profile/data/sample-profile';
import type { SeedContract } from '@/features/seed-contract/types';
import { createSeedRequisitionColumns } from '@/features/seed-requisition/components/data-entries/columns';
import { SeedRequisitionsTable } from '@/features/seed-requisition/components/data-entries/seed-requisitions-table';
import { contractRequestRows } from '@/features/seed-requisition/lib/contract-request-rows';
import { contractRemainders } from '@/features/seed-requisition/lib/requisition-quantity';

export function SeedRequisitionTab({
  contracts = SAMPLE_CONTRACTS,
}: {
  contracts?: SeedContract[];
}) {
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const rows = useMemo(() => contractRequestRows(contracts), [contracts]);
  const remainders = useMemo(() => contractRemainders(contracts), [contracts]);
  const columns = useMemo(() => createSeedRequisitionColumns(remainders), [remainders]);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Seed requisitions</CardTitle>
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
        <SeedRequisitionsTable
          columns={columns}
          data={rows}
          remainders={remainders}
          onDisplayedRowCountChange={setDisplayedRowCount}
        />
      </PageCardContent>
    </PageCard>
  );
}
