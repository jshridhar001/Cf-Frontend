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
import { useDehaulmings } from '@/features/field-operations/dehaulming/api/use-dehaulmings';
import {
  createDehaulmingReportColumns,
  DEHAULMING_DATE_COLUMN_IDS,
  DEHAULMING_SUM_COLUMN_IDS,
} from '@/features/field-operations/dehaulming/components/report/report-columns';
import { formatActivityReportDate } from '@/features/field-operations/lib/report/format-report-date';
import { dehaulmingReportColumnPreferences } from '@/features/field-operations/dehaulming/lib/report-column-preferences';
import type { Dehaulming } from '@/features/field-operations/dehaulming/types';
import { getApiErrorMessage } from '@/lib/api-client';
import type { ReportDateBasisOption } from '@/lib/report-date-range';

const ROW_NOUN = { singular: 'dehaulming', plural: 'dehaulmings' } as const;

const DEHAULMING_DATE_BASIS_OPTIONS: ReadonlyArray<ReportDateBasisOption> = [
  { value: 'createdAt', label: 'system_entry_date' },
  { value: 'activityDate', label: 'Start date' },
];

const EXCEL_CONFIG = {
  title: 'Dehaulming Report',
  sheetName: 'Dehaulmings',
  fileNamePrefix: 'dehaulming-report',
  rowNoun: ROW_NOUN,
  sumColumnIds: DEHAULMING_SUM_COLUMN_IDS,
  dateColumnIds: DEHAULMING_DATE_COLUMN_IDS,
  columnWidths: {
    family: 22,
    farmer: 26,
    station: 18,
    field: 18,
    officer: 22,
    startDate: 14,
    endDate: 14,
    createdBy: 20,
    createdAt: 22,
  },
};

function ReportReady({ dehaulmings }: { dehaulmings: Dehaulming[] }) {
  const columns = useMemo(() => createDehaulmingReportColumns(), []);
  const dateAccessors = useMemo(
    () => ({
      createdAt: (row: Dehaulming) => row.createdAt,
      activityDate: (row: Dehaulming) => row.startDate,
    }),
    [],
  );
  const table = useActivityReportTable({
    data: dehaulmings,
    columns,
    preferences: dehaulmingReportColumnPreferences,
    dateAccessors,
    dateBasisOptions: DEHAULMING_DATE_BASIS_OPTIONS,
  });
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <ActivityReportActions
        table={table}
        preferences={dehaulmingReportColumnPreferences}
        excelConfig={EXCEL_CONFIG}
        displayedRowCount={displayedRowCount}
        rowNoun={ROW_NOUN}
      />
      <ActivityReportTableView
        table={table}
        rowNoun={ROW_NOUN}
        sumColumnIds={DEHAULMING_SUM_COLUMN_IDS}
        onDisplayedRowCountChange={setDisplayedRowCount}
        renderMobileItem={(dehaulming) => (
          <Item variant="outline" size="sm" className="items-start">
            <ItemHeader className="gap-3">
              <ItemContent className="min-w-0">
                <ItemTitle>
                  <ReportFarmerLink
                    farmerId={dehaulming.field.farmer.id}
                    name={dehaulming.field.farmer.name}
                  />
                </ItemTitle>
                <ItemDescription className="flex flex-wrap items-center gap-x-1">
                  <span>{dehaulming.field.farmer.station.name}</span>
                  {dehaulming.field.farmer.family ? (
                    <>
                      <span>·</span>
                      <ReportFamilyLink
                        familyId={dehaulming.field.farmer.family.id}
                        name={dehaulming.field.farmer.family.name}
                      />
                    </>
                  ) : null}
                  <span>·</span>
                  <ReportFieldLink
                    farmerId={dehaulming.field.farmer.id}
                    fieldId={dehaulming.field.id}
                    name={dehaulming.field.name}
                  />
                </ItemDescription>
              </ItemContent>
            </ItemHeader>
            <ItemContent>
              <ItemDescription>
                {formatActivityReportDate(dehaulming.startDate) ?? '—'} →{' '}
                {formatActivityReportDate(dehaulming.endDate) ?? '—'}
              </ItemDescription>
            </ItemContent>
          </Item>
        )}
      />
    </div>
  );
}

export function ReportTabContent() {
  const { data: dehaulmings, isPending, isError, error } = useDehaulmings();

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Report</CardTitle>
        <CardDescription className="hidden sm:block">
          Build a read-only view with filters and grouping for dehaulming records.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {isPending && dehaulmings === undefined ? <DataTableSkeleton /> : null}

        {isError && dehaulmings === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {dehaulmings !== undefined ? <ReportReady dehaulmings={dehaulmings} /> : null}
      </PageCardContent>
    </PageCard>
  );
}
