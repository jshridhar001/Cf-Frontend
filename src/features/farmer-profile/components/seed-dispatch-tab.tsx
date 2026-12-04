import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { columns } from '@/features/seed-dispatch/components/data-entries/columns';
import { SeedDispatchesTable } from '@/features/seed-dispatch/components/data-entries/seed-dispatches-table';
import type { SeedDispatch } from '@/features/seed-dispatch/types';

export function SeedDispatchTab({ dispatches }: { dispatches: SeedDispatch[] }) {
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
        <CardAction className="flex items-center gap-2">
          <Button className="hidden md:inline-flex" asChild>
            <Link to="/seed_dispatch/create">
              <Plus data-icon="inline-start" />
              Add Dispatch
            </Link>
          </Button>
          <Button
            size="icon"
            className="min-h-11 min-w-11 md:hidden"
            aria-label="Add dispatch"
            asChild
          >
            <Link to="/seed_dispatch/create">
              <Plus />
            </Link>
          </Button>
          {displayedRowCount !== null ? (
            <Badge variant="secondary" className="tabular-nums">
              Total {displayedRowCount} {rowLabel}
            </Badge>
          ) : null}
        </CardAction>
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
