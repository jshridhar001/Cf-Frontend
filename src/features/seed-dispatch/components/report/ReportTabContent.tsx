import type { ColumnVisibilityState } from '@tanstack/react-table';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { useSeedDispatches } from '@/features/seed-dispatch/api/use-seed-dispatches';
import { SeedDispatchReportTable } from '@/features/seed-dispatch/components/report/seed-dispatch-report-table';
import { useSeedDispatchReportTable } from '@/features/seed-dispatch/components/report/use-seed-dispatch-report-table';
import { ViewFiltersSheet } from '@/features/seed-dispatch/components/report/view-filters/ViewFiltersSheet';
import { dispatchReportRows } from '@/features/seed-dispatch/lib/dispatch-report-rows';
import type { SeedDispatch } from '@/features/seed-dispatch/types';
import { getApiErrorMessage } from '@/lib/api-client';

type QuantityMode = 'all' | 'bags' | 'acres';

const BAG_COLUMN_IDS = ['contractBags', 'requestedBags'] as const;
const ACRE_COLUMN_IDS = ['contractAcres', 'requestedAcres'] as const;
const UNIT_COLUMN_IDS = [...BAG_COLUMN_IDS, ...ACRE_COLUMN_IDS];

function ReportReady({ dispatches }: { dispatches: SeedDispatch[] }) {
  const [quantityMode, setQuantityMode] = useState<QuantityMode>('all');
  const visibleDispatches = useMemo(() => {
    if (quantityMode === 'bags') {
      return dispatches.filter((dispatch) =>
        dispatch.dispatchRequisitions.some(
          (stop) => stop.contract.requestedBags != null || stop.requisition?.bags != null,
        ),
      );
    }
    if (quantityMode === 'acres') {
      return dispatches.filter((dispatch) =>
        dispatch.dispatchRequisitions.some(
          (stop) => stop.contract.requestedAcres != null || stop.requisition?.acres != null,
        ),
      );
    }
    return dispatches;
  }, [dispatches, quantityMode]);
  const rows = useMemo(() => dispatchReportRows(visibleDispatches), [visibleDispatches]);
  const table = useSeedDispatchReportTable(rows);
  const tableRef = useRef(table);
  tableRef.current = table;
  const unitColumnSnapshotRef = useRef<ColumnVisibilityState | null>(null);
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const rowLabel = displayedRowCount === 1 ? 'row' : 'rows';

  useEffect(() => {
    const currentTable = tableRef.current;

    if (quantityMode === 'all') {
      const snapshot = unitColumnSnapshotRef.current;
      if (!snapshot) return;
      unitColumnSnapshotRef.current = null;
      currentTable.setColumnVisibility((prev) => {
        const next = { ...prev };
        for (const id of UNIT_COLUMN_IDS) {
          if (snapshot[id] === false) next[id] = false;
          else delete next[id];
        }
        return next;
      });
      return;
    }

    if (!unitColumnSnapshotRef.current) {
      const current = currentTable.state.columnVisibility;
      unitColumnSnapshotRef.current = Object.fromEntries(
        UNIT_COLUMN_IDS.map((id) => [id, current[id] !== false]),
      );
    }

    const hideIds = quantityMode === 'bags' ? ACRE_COLUMN_IDS : BAG_COLUMN_IDS;
    const showIds = quantityMode === 'bags' ? BAG_COLUMN_IDS : ACRE_COLUMN_IDS;

    currentTable.setColumnVisibility((prev) => {
      const next = { ...prev };
      for (const id of hideIds) next[id] = false;
      for (const id of showIds) delete next[id];
      return next;
    });
  }, [quantityMode]);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {displayedRowCount !== null ? (
          <Badge variant="secondary" className="tabular-nums">
            Total {displayedRowCount} {rowLabel}
          </Badge>
        ) : null}
        <Button
          type="button"
          variant={quantityMode === 'bags' ? 'default' : 'outline'}
          size="sm"
          className="min-h-11 shrink-0 sm:min-h-8"
          aria-pressed={quantityMode === 'bags'}
          onClick={() => setQuantityMode((mode) => (mode === 'bags' ? 'all' : 'bags'))}
        >
          Show Bags
        </Button>
        <Button
          type="button"
          variant={quantityMode === 'acres' ? 'default' : 'outline'}
          size="sm"
          className="min-h-11 shrink-0 sm:min-h-8"
          aria-pressed={quantityMode === 'acres'}
          onClick={() => setQuantityMode((mode) => (mode === 'acres' ? 'all' : 'acres'))}
        >
          Show Acres
        </Button>
        <ViewFiltersSheet table={table} />
      </div>
      <SeedDispatchReportTable table={table} onDisplayedRowCountChange={setDisplayedRowCount} />
    </div>
  );
}

export function ReportTabContent() {
  const { data: dispatches, isPending, isError, error } = useSeedDispatches();

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Report</CardTitle>
        <CardDescription className="hidden sm:block">
          Build a read-only view with filters, grouping, and bag/acre totals.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {isPending && dispatches === undefined ? <DataTableSkeleton /> : null}

        {isError && dispatches === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {dispatches !== undefined ? <ReportReady dispatches={dispatches} /> : null}
      </PageCardContent>
    </PageCard>
  );
}
