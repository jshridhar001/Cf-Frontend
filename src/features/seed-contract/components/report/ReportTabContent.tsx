import type { ColumnVisibilityState } from '@tanstack/react-table';
import { Eye, FileSpreadsheet, Loader2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { useSeedContracts } from '@/features/seed-contract/api/use-seed-contracts';
import { SeedContractReportTable } from '@/features/seed-contract/components/report/seed-contract-report-table';
import { useSeedContractReportTable } from '@/features/seed-contract/components/report/use-seed-contract-report-table';
import {
  buildSeedContractReportExcelPackage,
  exportSeedContractReportExcel,
} from '@/features/seed-contract/components/report/utils/export-seed-contract-report-excel';
import { ViewFiltersSheet } from '@/features/seed-contract/components/report/view-filters/ViewFiltersSheet';
import type { SeedContract } from '@/features/seed-contract/types';
import { getApiErrorMessage } from '@/lib/api-client';
import { openExcelPreviewInNewTab } from '@/lib/excel-preview-tab';
import { preloadExcelJS } from '@/lib/load-exceljs';

type QuantityMode = 'all' | 'bags' | 'acres';

const BAG_COLUMN_IDS = ['bags'] as const;
const ACRE_COLUMN_IDS = ['acres'] as const;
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
  const table = useSeedContractReportTable(visibleContracts);
  const tableRef = useRef(table);
  tableRef.current = table;
  const unitColumnSnapshotRef = useRef<ColumnVisibilityState | null>(null);
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const rowLabel = displayedRowCount === 1 ? 'contract' : 'contracts';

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

  const handlePreviewExcel = () => {
    if (isExporting) return;
    setIsExporting(true);
    void openExcelPreviewInNewTab(() => buildSeedContractReportExcelPackage(table))
      .catch((exportError: unknown) => {
        const message =
          exportError instanceof Error
            ? exportError.message
            : 'Failed to open Excel preview. Please try again.';
        toast.error(message, { position: 'top-center' });
      })
      .finally(() => {
        setIsExporting(false);
      });
  };

  const handleDownloadExcel = () => {
    if (isExporting) return;
    setIsExporting(true);
    void exportSeedContractReportExcel(table)
      .then(() => {
        toast.success('Excel downloaded', { position: 'top-center' });
      })
      .catch((exportError: unknown) => {
        const message =
          exportError instanceof Error
            ? exportError.message
            : 'Failed to export Excel. Please try again.';
        toast.error(message, { position: 'top-center' });
      })
      .finally(() => {
        setIsExporting(false);
      });
  };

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
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-11 shrink-0 sm:min-h-8"
          disabled={isExporting}
          onMouseEnter={() => {
            void preloadExcelJS();
          }}
          onClick={handlePreviewExcel}
        >
          {isExporting ? (
            <Loader2 className="size-4 animate-spin" data-icon="inline-start" />
          ) : (
            <Eye data-icon="inline-start" />
          )}
          Preview
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-11 shrink-0 sm:min-h-8"
          disabled={isExporting}
          onMouseEnter={() => {
            void preloadExcelJS();
          }}
          onClick={handleDownloadExcel}
        >
          {isExporting ? (
            <Loader2 className="size-4 animate-spin" data-icon="inline-start" />
          ) : (
            <FileSpreadsheet data-icon="inline-start" />
          )}
          Excel
        </Button>
      </div>
      <SeedContractReportTable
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
