import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { columns } from '@/features/seed-dispatch/components/data-entries/columns';
import { SeedDispatchesTable } from '@/features/seed-dispatch/components/data-entries/seed-dispatches-table';
import {
  type LotReceiptFarmerContact,
  LotReceiptDialog,
} from '@/features/seed-dispatch/components/lot-receipt-dialog';
import type { SeedDispatch, SeedDispatchStop } from '@/features/seed-dispatch/types';

export function SeedDispatchTab({
  dispatches,
  farmer,
}: {
  dispatches: SeedDispatch[];
  farmer?: LotReceiptFarmerContact;
}) {
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const [activeStop, setActiveStop] = useState<SeedDispatchStop | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const rows = useMemo(() => dispatches, [dispatches]);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';
  const enableLotReceive = Boolean(farmer);

  function openReceive(stop: SeedDispatchStop) {
    setActiveStop(stop);
    setDialogOpen(true);
  }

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
          enableLotReceive={enableLotReceive}
          hideFarmerName={enableLotReceive}
          onReceiveLot={enableLotReceive ? (stop) => openReceive(stop) : undefined}
        />
      </PageCardContent>

      {farmer ? (
        <LotReceiptDialog
          stop={activeStop}
          farmer={farmer}
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setActiveStop(null);
          }}
        />
      ) : null}
    </PageCard>
  );
}
