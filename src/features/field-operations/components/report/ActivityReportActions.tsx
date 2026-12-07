import { Eye, FileSpreadsheet, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type {
  ActivityReportTable,
  AnyActivityReportTable,
} from '@/features/field-operations/components/report/use-activity-report-table';
import {
  type ActivityReportExcelConfig,
  buildActivityReportExcelPackage,
  exportActivityReportExcel,
} from '@/features/field-operations/components/report/utils/export-activity-report-excel';
import { ViewFiltersSheet } from '@/features/field-operations/components/report/view-filters/ViewFiltersSheet';
import type { ActivityReportColumnPreferencesApi } from '@/features/field-operations/lib/report/report-column-preferences';
import { openExcelPreviewInNewTab } from '@/lib/excel-preview-tab';
import { preloadExcelJS } from '@/lib/load-exceljs';

export function ActivityReportActions<TData extends { id: string }>({
  table,
  preferences,
  excelConfig,
  displayedRowCount,
  rowNoun,
  extraActions,
}: {
  table: ActivityReportTable<TData>;
  preferences: ActivityReportColumnPreferencesApi;
  excelConfig: ActivityReportExcelConfig;
  displayedRowCount: number | null;
  rowNoun: { singular: string; plural: string };
  extraActions?: ReactNode;
}) {
  const sharedTable = table as AnyActivityReportTable;
  const [isExporting, setIsExporting] = useState(false);
  const label = displayedRowCount === 1 ? rowNoun.singular : rowNoun.plural;

  const handlePreviewExcel = () => {
    if (isExporting) return;
    setIsExporting(true);
    void openExcelPreviewInNewTab(() =>
      buildActivityReportExcelPackage(sharedTable, excelConfig),
    )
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
    void exportActivityReportExcel(sharedTable, excelConfig)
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
    <div className="flex flex-wrap items-center justify-end gap-2">
      {displayedRowCount !== null ? (
        <Badge variant="secondary" className="tabular-nums">
          Total {displayedRowCount} {label}
        </Badge>
      ) : null}
      {extraActions}
      <ViewFiltersSheet table={sharedTable} preferences={preferences} />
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
  );
}
