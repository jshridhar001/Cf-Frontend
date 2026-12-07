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
import type { ActivityReportColumnPreferencesApi } from '@/features/field-operations/lib/report/report-column-preferences';
import {
  formatReportDecimal,
  formatReportInteger,
  sumNumericField,
} from '@/features/field-operations/lib/report/report-aggregates';
import { useStripTestGroups } from '@/features/field-operations/strip-test/api/use-strip-test-groups';
import {
  createStripTestReportColumns,
  STRIP_TEST_DATE_COLUMN_IDS,
  STRIP_TEST_DECIMAL_COLUMN_IDS,
  STRIP_TEST_SUM_COLUMN_IDS,
} from '@/features/field-operations/strip-test/components/report/report-columns';
import { formatActivityReportDate } from '@/features/field-operations/lib/report/format-report-date';
import {
  formatTuberRecords,
  stripTestTableRows,
  totalStripTestPlants,
} from '@/features/field-operations/strip-test/lib/format-strip-test';
import {
  stripTestPostReportColumnPreferences,
  stripTestPreReportColumnPreferences,
} from '@/features/field-operations/strip-test/lib/report-column-preferences';
import type { StripTestTableRow, StripTestType } from '@/features/field-operations/strip-test/types';
import { getApiErrorMessage } from '@/lib/api-client';
import { formatUpTo2Decimals } from '@/lib/format-number';
import type { ReportDateBasisOption } from '@/lib/report-date-range';

const ROW_NOUN = { singular: 'strip', plural: 'strips' } as const;

const STRIP_TEST_DATE_BASIS_OPTIONS: ReadonlyArray<ReportDateBasisOption> = [
  { value: 'createdAt', label: 'system_entry_date' },
  { value: 'activityDate', label: 'Start date' },
];

function excelConfigFor(type: StripTestType) {
  const isPre = type === 'PRE_DEHAULMING';
  return {
    title: isPre ? 'Strip Test Pre-Dehaulming Report' : 'Strip Test Post-Dehaulming Report',
    sheetName: isPre ? 'Strip test pre' : 'Strip test post',
    fileNamePrefix: isPre ? 'strip-test-pre-report' : 'strip-test-post-report',
    rowNoun: ROW_NOUN,
    sumColumnIds: STRIP_TEST_SUM_COLUMN_IDS,
    decimalColumnIds: STRIP_TEST_DECIMAL_COLUMN_IDS,
    dateColumnIds: STRIP_TEST_DATE_COLUMN_IDS,
    columnWidths: {
      family: 22,
      farmer: 26,
      station: 18,
      field: 18,
      officer: 22,
      group: 16,
      startDate: 14,
      endDate: 14,
      length: 10,
      width: 10,
      plants: 10,
      stems: 10,
      tubers: 36,
      createdBy: 20,
      createdAt: 22,
    },
    sumValue: (columnId: string, leaves: unknown[]) => {
      const rows = leaves as StripTestTableRow[];
      if (columnId === 'plants') return sumNumericField(rows, (row) => row.strip.numberOfPlants);
      if (columnId === 'length') return sumNumericField(rows, (row) => row.strip.stripLength);
      if (columnId === 'width') return sumNumericField(rows, (row) => row.strip.stripWidth);
      if (columnId === 'stems') return sumNumericField(rows, (row) => row.strip.stemsPerPlant);
      return null;
    },
  };
}

function preferencesFor(type: StripTestType): ActivityReportColumnPreferencesApi {
  return type === 'PRE_DEHAULMING'
    ? stripTestPreReportColumnPreferences
    : stripTestPostReportColumnPreferences;
}

function ReportReady({
  rows,
  type,
}: {
  rows: StripTestTableRow[];
  type: StripTestType;
}) {
  const preferences = preferencesFor(type);
  const columns = useMemo(() => createStripTestReportColumns(), []);
  const dateAccessors = useMemo(
    () => ({
      createdAt: (row: StripTestTableRow) => row.strip.createdAt,
      activityDate: (row: StripTestTableRow) => row.strip.startDate,
    }),
    [],
  );
  const table = useActivityReportTable({
    data: rows,
    columns,
    preferences,
    dateAccessors,
    dateBasisOptions: STRIP_TEST_DATE_BASIS_OPTIONS,
  });
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);

  const filteredLeaves = table
    .getFilteredRowModel()
    .flatRows.filter((row) => !row.getIsGrouped())
    .map((row) => row.original);
  const plantsTotal = totalStripTestPlants(filteredLeaves);
  const lengthTotal = sumNumericField(filteredLeaves, (row) => row.strip.stripLength);
  const widthTotal = sumNumericField(filteredLeaves, (row) => row.strip.stripWidth);
  const stemsTotal = sumNumericField(filteredLeaves, (row) => row.strip.stemsPerPlant);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <ActivityReportActions
        table={table}
        preferences={preferences}
        excelConfig={excelConfigFor(type)}
        displayedRowCount={displayedRowCount}
        rowNoun={ROW_NOUN}
      />
      <ActivityReportTableView
        table={table}
        rowNoun={ROW_NOUN}
        sumColumnIds={STRIP_TEST_SUM_COLUMN_IDS}
        onDisplayedRowCountChange={setDisplayedRowCount}
        renderFooterCell={(columnId, index) => {
          if (index === 0) return 'Total';
          if (columnId === 'plants') return formatReportInteger(plantsTotal);
          if (columnId === 'length') return formatReportDecimal(lengthTotal);
          if (columnId === 'width') return formatReportDecimal(widthTotal);
          if (columnId === 'stems') return formatReportDecimal(stemsTotal);
          return null;
        }}
        mobileTotals={
          <>
            <span className="font-medium">Total</span>
            <span className="text-muted-foreground">
              {' '}
              · {formatReportInteger(plantsTotal)} plants
            </span>
          </>
        }
        renderMobileItem={(row) => (
          <Item variant="outline" size="sm" className="items-start">
            <ItemHeader className="gap-3">
              <ItemContent className="min-w-0">
                <ItemTitle>
                  <ReportFarmerLink
                    farmerId={row.group.field.farmer.id}
                    name={row.group.field.farmer.name}
                  />
                </ItemTitle>
                <ItemDescription className="flex flex-wrap items-center gap-x-1">
                  <span>{row.group.field.farmer.station.name}</span>
                  {row.group.field.farmer.family ? (
                    <>
                      <span>·</span>
                      <ReportFamilyLink
                        familyId={row.group.field.farmer.family.id}
                        name={row.group.field.farmer.family.name}
                      />
                    </>
                  ) : null}
                  <span>·</span>
                  <ReportFieldLink
                    farmerId={row.group.field.farmer.id}
                    fieldId={row.group.field.id}
                    name={row.group.field.name}
                  />
                  <span>·</span>
                  <span>{row.group.name}</span>
                </ItemDescription>
              </ItemContent>
            </ItemHeader>
            <ItemContent>
              <ItemDescription>
                {formatActivityReportDate(row.strip.startDate) ?? '—'} →{' '}
                {formatActivityReportDate(row.strip.endDate) ?? '—'}
              </ItemDescription>
              <ItemDescription>
                {formatUpTo2Decimals(row.strip.stripLength)} ×{' '}
                {formatUpTo2Decimals(row.strip.stripWidth)} · {row.strip.numberOfPlants} plants
              </ItemDescription>
              <ItemDescription>
                {formatTuberRecords(row.strip.tuberRecords) ?? '—'}
              </ItemDescription>
            </ItemContent>
          </Item>
        )}
      />
    </div>
  );
}

export function ReportTabContent({
  type,
  description,
}: {
  type: StripTestType;
  description: string;
}) {
  const { data: groups, isPending, isError, error } = useStripTestGroups();
  const rows = useMemo(
    () => (groups ? stripTestTableRows(groups, type) : undefined),
    [groups, type],
  );

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Report</CardTitle>
        <CardDescription className="hidden sm:block">{description}</CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {isPending && rows === undefined ? <DataTableSkeleton /> : null}

        {isError && rows === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {rows !== undefined ? <ReportReady rows={rows} type={type} /> : null}
      </PageCardContent>
    </PageCard>
  );
}
