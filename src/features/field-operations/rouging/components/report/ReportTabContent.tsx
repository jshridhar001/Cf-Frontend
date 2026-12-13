import { useMemo, useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemHeader,
  ItemTitle,
} from '@/components/ui/item';
import { ActivityReportActions } from '@/features/field-operations/components/report/ActivityReportActions';
import { ActivityReportTableView } from '@/features/field-operations/components/report/activity-report-table';
import {
  ReportFamilyLink,
  ReportFarmerLink,
  ReportFieldLink,
} from '@/features/field-operations/components/report/report-entity-links';
import { useActivityReportTable } from '@/features/field-operations/components/report/use-activity-report-table';
import {
  formatReportDecimal,
  sumNumericField,
} from '@/features/field-operations/lib/report/report-aggregates';
import { useRougings } from '@/features/field-operations/rouging/api/use-rougings';
import {
  createRougingReportColumns,
  ROUGING_DATE_COLUMN_IDS,
  ROUGING_DECIMAL_COLUMN_IDS,
  ROUGING_SUM_COLUMN_IDS,
} from '@/features/field-operations/rouging/components/report/report-columns';
import { formatActivityReportDate } from '@/features/field-operations/lib/report/format-report-date';
import { sumUniqueFieldAcres } from '@/features/field-operations/rouging/lib/format-rouging';
import { rougingReportColumnPreferences } from '@/features/field-operations/rouging/lib/report-column-preferences';
import type { Rouging } from '@/features/field-operations/rouging/types';
import { getApiErrorMessage } from '@/lib/api-client';
import { formatUpTo2Decimals } from '@/lib/format-number';
import type { ReportDateBasisOption } from '@/lib/report-date-range';

const ROW_NOUN = { singular: 'rouging', plural: 'rougings' } as const;

const ROUGING_DATE_BASIS_OPTIONS: ReadonlyArray<ReportDateBasisOption> = [
  { value: 'createdAt', label: 'system_entry_date' },
  { value: 'activityDate', label: 'Start date' },
];

const EXCEL_CONFIG = {
  title: 'Rouging Report',
  sheetName: 'Rougings',
  fileNamePrefix: 'rouging-report',
  rowNoun: ROW_NOUN,
  sumColumnIds: new Set([...ROUGING_SUM_COLUMN_IDS, 'acres']),
  decimalColumnIds: ROUGING_DECIMAL_COLUMN_IDS,
  dateColumnIds: ROUGING_DATE_COLUMN_IDS,
  columnWidths: {
    family: 22,
    farmer: 26,
    station: 18,
    field: 18,
    acres: 12,
    officer: 22,
    startDate: 14,
    endDate: 14,
    virus: 16,
    offVariety: 16,
    createdBy: 20,
    createdAt: 22,
  },
  sumValue: (columnId: string, leaves: unknown[]) => {
    const rows = leaves as Rouging[];
    if (columnId === 'acres') {
      return sumUniqueFieldAcres(rows);
    }
    if (columnId === 'virus') {
      return sumNumericField(rows, (row) => row.virusInfectedPlantsRemoved);
    }
    if (columnId === 'offVariety') {
      return sumNumericField(rows, (row) => row.offVarietyTypeRemoval);
    }
    return null;
  },
};

function ReportReady({ rougings }: { rougings: Rouging[] }) {
  const columns = useMemo(() => createRougingReportColumns(), []);
  const dateAccessors = useMemo(
    () => ({
      createdAt: (row: Rouging) => row.createdAt,
      activityDate: (row: Rouging) => row.startDate,
    }),
    [],
  );
  const table = useActivityReportTable({
    data: rougings,
    columns,
    preferences: rougingReportColumnPreferences,
    dateAccessors,
    dateBasisOptions: ROUGING_DATE_BASIS_OPTIONS,
  });
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);

  const filteredLeaves = table
    .getFilteredRowModel()
    .flatRows.filter((row) => !row.getIsGrouped())
    .map((row) => row.original);
  const acresTotal = sumUniqueFieldAcres(filteredLeaves);
  const virusTotal = sumNumericField(filteredLeaves, (row) => row.virusInfectedPlantsRemoved);
  const offVarietyTotal = sumNumericField(filteredLeaves, (row) => row.offVarietyTypeRemoval);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <ActivityReportActions
        table={table}
        preferences={rougingReportColumnPreferences}
        excelConfig={EXCEL_CONFIG}
        displayedRowCount={displayedRowCount}
        rowNoun={ROW_NOUN}
      />
      <ActivityReportTableView
        table={table}
        rowNoun={ROW_NOUN}
        sumColumnIds={ROUGING_SUM_COLUMN_IDS}
        onDisplayedRowCountChange={setDisplayedRowCount}
        renderFooterCell={(columnId, index) => {
          if (index === 0) return 'Total';
          if (columnId === 'acres') return formatReportDecimal(acresTotal);
          if (columnId === 'virus') return formatReportDecimal(virusTotal);
          if (columnId === 'offVariety') return formatReportDecimal(offVarietyTotal);
          return null;
        }}
        mobileTotals={
          <>
            <span className="font-medium">Total</span>
            <span className="text-muted-foreground">
              {' '}
              · {formatReportDecimal(acresTotal)} acres · virus {formatReportDecimal(virusTotal)} ·
              off-variety {formatReportDecimal(offVarietyTotal)}
            </span>
          </>
        }
        renderMobileItem={(rouging) => (
          <Item variant="outline" size="sm" className="items-start">
            <ItemHeader className="gap-3">
              <ItemContent className="min-w-0">
                <ItemTitle>
                  <ReportFarmerLink
                    farmerId={rouging.field.farmer.id}
                    name={rouging.field.farmer.name}
                  />
                </ItemTitle>
                <ItemDescription className="flex flex-wrap items-center gap-x-1">
                  <span>{rouging.field.farmer.station.name}</span>
                  {rouging.field.farmer.family ? (
                    <>
                      <span>·</span>
                      <ReportFamilyLink
                        familyId={rouging.field.farmer.family.id}
                        name={rouging.field.farmer.family.name}
                      />
                    </>
                  ) : null}
                  <span>·</span>
                  <ReportFieldLink
                    farmerId={rouging.field.farmer.id}
                    fieldId={rouging.field.id}
                    name={rouging.field.name}
                  />
                  <span>·</span>
                  <span>{formatUpTo2Decimals(rouging.field.acres)} ac</span>
                </ItemDescription>
              </ItemContent>
            </ItemHeader>
            <ItemContent>
              <ItemDescription>
                {formatActivityReportDate(rouging.startDate) ?? '—'} →{' '}
                {formatActivityReportDate(rouging.endDate) ?? '—'}
              </ItemDescription>
              <ItemDescription>
                Virus {rouging.virusInfectedPlantsRemoved
                  ? formatUpTo2Decimals(rouging.virusInfectedPlantsRemoved)
                  : '—'}{' '}
                · Off-variety{' '}
                {rouging.offVarietyTypeRemoval
                  ? formatUpTo2Decimals(rouging.offVarietyTypeRemoval)
                  : '—'}
              </ItemDescription>
            </ItemContent>
          </Item>
        )}
      />
    </div>
  );
}

export function ReportTabContent() {
  const { data: rougings, isPending, isError, error } = useRougings();

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Report</CardTitle>
        <CardDescription className="hidden sm:block">
          Build a read-only view with filters, grouping, and removal totals.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {isPending && rougings === undefined ? <DataTableSkeleton /> : null}

        {isError && rougings === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {rougings !== undefined ? <ReportReady rougings={rougings} /> : null}
      </PageCardContent>
    </PageCard>
  );
}
