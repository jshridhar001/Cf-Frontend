import { useMemo, useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { SAMPLE_CONTRACTS } from '@/features/farmer-profile/data/sample-profile';
import { columns } from '@/features/seed-contract/components/data-entries/columns';
import { SeedContractsTable } from '@/features/seed-contract/components/data-entries/seed-contracts-table';
import type { SeedContract } from '@/features/seed-contract/types';

export function SeedContractsTab({ contracts = SAMPLE_CONTRACTS }: { contracts?: SeedContract[] }) {
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const rows = useMemo(() => contracts, [contracts]);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Seed contracts</CardTitle>
        <CardDescription className="hidden sm:block">
          Add and update seed contract records for the current season.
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
        <SeedContractsTable
          columns={columns}
          data={rows}
          onDisplayedRowCountChange={setDisplayedRowCount}
        />
      </PageCardContent>
    </PageCard>
  );
}
