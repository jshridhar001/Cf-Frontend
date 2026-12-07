import { Eye, FileSpreadsheet, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { AnyActivityReportTable } from '@/features/field-operations/components/report/use-activity-report-table';
import { ViewFiltersSheet } from '@/features/field-operations/components/report/view-filters/ViewFiltersSheet';
import type { FieldsListTable } from '@/features/field-operations/fields/components/use-fields-list-table';
import { fieldsListColumnPreferences } from '@/features/field-operations/fields/lib/report-column-preferences';
import {
  buildFieldsListExcelPackage,
  exportFieldsListExcel,
} from '@/features/field-operations/fields/utils/export-fields-excel';
import { openExcelPreviewInNewTab } from '@/lib/excel-preview-tab';
import { preloadExcelJS } from '@/lib/load-exceljs';

export function FieldsReportActions({
  table,
  displayedRowCount,
}: {
  table: FieldsListTable;
  displayedRowCount: number;
}) {
  const [isExporting, setIsExporting] = useState(false);
  const label = displayedRowCount === 1 ? 'field' : 'fields';

  const handlePreviewExcel = () => {
    if (isExporting) return;
    setIsExporting(true);
    void openExcelPreviewInNewTab(() => buildFieldsListExcelPackage(table))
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
    void exportFieldsListExcel(table)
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
      <Badge variant="secondary" className="tabular-nums">
        Total {displayedRowCount} {label}
      </Badge>
      <ViewFiltersSheet
        table={table as unknown as AnyActivityReportTable}
        preferences={fieldsListColumnPreferences}
      />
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
