import { useMemo, useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { SAMPLE_DISPATCHES } from '@/features/farmer-profile/data/sample-profile';
import { columns } from '@/features/seed-dispatch/components/data-entries/columns';
import { SeedDispatchesTable } from '@/features/seed-dispatch/components/data-entries/seed-dispatches-table';
import type { SeedDispatch } from '@/features/seed-dispatch/types';

export function SeedDispatchTab({
  dispatches = SAMPLE_DISPATCHES,
}: {
  dispatches?: SeedDispatch[];
}) {
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const rows = useMemo(() => dispatches, [dispatches]);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Seed dispatch</CardTitle>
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
        <SeedDispatchesTable
          columns={columns}
          data={rows}
          onDisplayedRowCountChange={setDisplayedRowCount}
        />
      </PageCardContent>
    </PageCard>
  );
}
