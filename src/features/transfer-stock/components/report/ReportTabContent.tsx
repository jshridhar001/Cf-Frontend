import { Eye, FileSpreadsheet, Loader2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { useStockTransfers } from '@/features/transfer-stock/api/use-stock-transfers';
import { TransferStockReportTableView } from '@/features/transfer-stock/components/report/transfer-stock-report-table';
import { useTransferStockReportTable } from '@/features/transfer-stock/components/report/use-transfer-stock-report-table';
import {
  buildTransferStockReportExcelPackage,
  exportTransferStockReportExcel,
} from '@/features/transfer-stock/components/report/utils/export-transfer-stock-report-excel';
import { ViewFiltersSheet } from '@/features/transfer-stock/components/report/view-filters/ViewFiltersSheet';
import { transferReportRows } from '@/features/transfer-stock/lib/transfer-report-rows';
import type { StockTransfer } from '@/features/transfer-stock/types';
import { getApiErrorMessage } from '@/lib/api-client';
import { openExcelPreviewInNewTab } from '@/lib/excel-preview-tab';
import { preloadExcelJS } from '@/lib/load-exceljs';

function ReportReady({ transfers }: { transfers: StockTransfer[] }) {
  const rows = useMemo(() => transferReportRows(transfers), [transfers]);
  const table = useTransferStockReportTable(rows);
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const rowLabel = displayedRowCount === 1 ? 'line' : 'lines';

  const handlePreviewExcel = () => {
    if (isExporting) return;
    setIsExporting(true);
    void openExcelPreviewInNewTab(() => buildTransferStockReportExcelPackage(table))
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
    void exportTransferStockReportExcel(table)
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
      <TransferStockReportTableView
        table={table}
        onDisplayedRowCountChange={setDisplayedRowCount}
      />
    </div>
  );
}

export function ReportTabContent() {
  const { data: transfers, isPending, isError, error } = useStockTransfers();

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Report</CardTitle>
        <CardDescription className="hidden sm:block">
          Build a read-only view of transfer lines with filters, grouping, and bag totals.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {isPending && transfers === undefined ? <DataTableSkeleton /> : null}

        {isError && transfers === undefined ? (
          <p className="text-sm text-destructive">
            {getApiErrorMessage(error, 'Failed to load transfers.')}
          </p>
        ) : null}

        {transfers !== undefined ? <ReportReady transfers={transfers} /> : null}
      </PageCardContent>
    </PageCard>
  );
}
