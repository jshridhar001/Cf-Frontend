import type { ColumnVisibilityState } from '@tanstack/react-table';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { useSeedContracts } from '@/features/seed-contract/api/use-seed-contracts';
import type { SeedContract } from '@/features/seed-contract/types';
import { SeedRequisitionReportTable } from '@/features/seed-requisition/components/report/seed-requisition-report-table';
import { useSeedRequisitionReportTable } from '@/features/seed-requisition/components/report/use-seed-requisition-report-table';
import { ViewFiltersSheet } from '@/features/seed-requisition/components/report/view-filters/ViewFiltersSheet';
import { contractRequestRows } from '@/features/seed-requisition/lib/contract-request-rows';
import { contractRemainders } from '@/features/seed-requisition/lib/requisition-quantity';
import { getApiErrorMessage } from '@/lib/api-client';

type QuantityMode = 'all' | 'bags' | 'acres';

const BAG_COLUMN_IDS = ['contractBags', 'bags', 'remainingBags'] as const;
const ACRE_COLUMN_IDS = ['contractAcres', 'acres', 'remainingAcres'] as const;
const UNIT_COLUMN_IDS = [...BAG_COLUMN_IDS, ...ACRE_COLUMN_IDS];

function ReportReady({ contracts }: { contracts: SeedContract[] }) {
  const [quantityMode, setQuantityMode] = useState<QuantityMode>('all');
  const visibleContracts = useMemo(() => {
    if (quantityMode === 'bags') {
      return contracts.filter((contract) => contract.requestedBags != null);
    }
    if (quantityMode === 'acres') {
      return contracts.filter((contract) => contract.requestedAcres != null);
    }
    return contracts;
  }, [contracts, quantityMode]);
  const rows = useMemo(() => contractRequestRows(visibleContracts), [visibleContracts]);
  const remainders = useMemo(() => contractRemainders(visibleContracts), [visibleContracts]);
  const table = useSeedRequisitionReportTable(rows, remainders);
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
        UNIT_COLUMN_IDS.map((id) => [id, current[id] === false ? false : true]),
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
      <SeedRequisitionReportTable
        table={table}
        onDisplayedRowCountChange={setDisplayedRowCount}
      />
    </div>
  );
}

export function ReportTabContent() {
  const { data: contracts, isPending, isError, error } = useSeedContracts();

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Report</CardTitle>
        <CardDescription className="hidden sm:block">
          Build a read-only view with filters, grouping, and bag/acre totals.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {isPending && contracts === undefined ? <DataTableSkeleton /> : null}

        {isError && contracts === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {contracts !== undefined ? <ReportReady contracts={contracts} /> : null}
      </PageCardContent>
    </PageCard>
  );
}
