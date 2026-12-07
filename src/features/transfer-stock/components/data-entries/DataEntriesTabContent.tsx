import { Link } from '@tanstack/react-router';
import { PlusIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { useStockTransfers } from '@/features/transfer-stock/api/use-stock-transfers';
import { createStockTransferColumns } from '@/features/transfer-stock/components/data-entries/columns';
import { StockTransfersTable } from '@/features/transfer-stock/components/data-entries/stock-transfers-table';
import { getApiErrorMessage } from '@/lib/api-client';

export function DataEntriesTabContent() {
  const { data: transfers, isPending, isError, error } = useStockTransfers();
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const columns = useMemo(() => createStockTransferColumns(), []);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Data entries</CardTitle>
        <CardDescription className="hidden sm:block">
          Create transfers and confirm or nullify receipt between farmers.
        </CardDescription>
        <CardAction className="flex items-center gap-2">
          {displayedRowCount !== null ? (
            <Badge variant="secondary" className="tabular-nums">
              Total {displayedRowCount} {rowLabel}
            </Badge>
          ) : null}
          <Button type="button" asChild aria-label="Create transfer">
            <Link to="/transfer_stock/create">
              <PlusIcon />
              <span className="hidden sm:inline">Create transfer</span>
            </Link>
          </Button>
        </CardAction>
      </PageCardHeader>
      <PageCardContent>
        {isPending && transfers === undefined ? <DataTableSkeleton /> : null}

        {isError && transfers === undefined ? (
          <p className="text-sm text-destructive">
            {getApiErrorMessage(error, 'Failed to load transfers.')}
          </p>
        ) : null}

        {transfers !== undefined ? (
          <StockTransfersTable
            columns={columns}
            data={transfers}
            onDisplayedRowCountChange={setDisplayedRowCount}
          />
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}
