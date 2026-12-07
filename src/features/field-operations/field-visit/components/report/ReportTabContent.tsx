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
import { useFieldVisits } from '@/features/field-operations/field-visit/api/use-field-visits';
import {
  createFieldVisitReportColumns,
  FIELD_VISIT_DATE_COLUMN_IDS,
  FIELD_VISIT_SUM_COLUMN_IDS,
} from '@/features/field-operations/field-visit/components/report/report-columns';
import { formatActivityReportDate } from '@/features/field-operations/lib/report/format-report-date';
import { fieldVisitReportColumnPreferences } from '@/features/field-operations/field-visit/lib/report-column-preferences';
import type { FieldVisit } from '@/features/field-operations/field-visit/types';
import { getApiErrorMessage } from '@/lib/api-client';
import type { ReportDateBasisOption } from '@/lib/report-date-range';

const ROW_NOUN = { singular: 'visit', plural: 'visits' } as const;

const FIELD_VISIT_DATE_BASIS_OPTIONS: ReadonlyArray<ReportDateBasisOption> = [
  { value: 'createdAt', label: 'system_entry_date' },
  { value: 'activityDate', label: 'Start date' },
];

const EXCEL_CONFIG = {
  title: 'Field Visit Report',
  sheetName: 'Field visits',
  fileNamePrefix: 'field-visit-report',
  rowNoun: ROW_NOUN,
  sumColumnIds: FIELD_VISIT_SUM_COLUMN_IDS,
  dateColumnIds: FIELD_VISIT_DATE_COLUMN_IDS,
  columnWidths: {
    family: 22,
    farmer: 26,
    station: 18,
    field: 18,
    officer: 22,
    startDate: 14,
    endDate: 14,
    observations: 36,
    createdBy: 20,
    createdAt: 22,
  },
};

function ReportReady({ visits }: { visits: FieldVisit[] }) {
  const columns = useMemo(() => createFieldVisitReportColumns(), []);
  const dateAccessors = useMemo(
    () => ({
      createdAt: (row: FieldVisit) => row.createdAt,
      activityDate: (row: FieldVisit) => row.startDate,
    }),
    [],
  );
  const table = useActivityReportTable({
    data: visits,
    columns,
    preferences: fieldVisitReportColumnPreferences,
    dateAccessors,
    dateBasisOptions: FIELD_VISIT_DATE_BASIS_OPTIONS,
  });
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <ActivityReportActions
        table={table}
        preferences={fieldVisitReportColumnPreferences}
        excelConfig={EXCEL_CONFIG}
        displayedRowCount={displayedRowCount}
        rowNoun={ROW_NOUN}
      />
      <ActivityReportTableView
        table={table}
        rowNoun={ROW_NOUN}
        sumColumnIds={FIELD_VISIT_SUM_COLUMN_IDS}
        onDisplayedRowCountChange={setDisplayedRowCount}
        renderMobileItem={(visit) => (
          <Item variant="outline" size="sm" className="items-start">
            <ItemHeader className="gap-3">
              <ItemContent className="min-w-0">
                <ItemTitle>
                  <ReportFarmerLink
                    farmerId={visit.field.farmer.id}
                    name={visit.field.farmer.name}
                  />
                </ItemTitle>
                <ItemDescription className="flex flex-wrap items-center gap-x-1">
                  <span>{visit.field.farmer.station.name}</span>
                  {visit.field.farmer.family ? (
                    <>
                      <span>·</span>
                      <ReportFamilyLink
                        familyId={visit.field.farmer.family.id}
                        name={visit.field.farmer.family.name}
                      />
                    </>
                  ) : null}
                  <span>·</span>
                  <ReportFieldLink
                    farmerId={visit.field.farmer.id}
                    fieldId={visit.field.id}
                    name={visit.field.name}
                  />
                </ItemDescription>
              </ItemContent>
            </ItemHeader>
            <ItemContent>
              <ItemDescription>
                {formatActivityReportDate(visit.startDate) ?? '—'} →{' '}
                {formatActivityReportDate(visit.endDate) ?? '—'}
              </ItemDescription>
              <ItemDescription>{visit.observations || '—'}</ItemDescription>
            </ItemContent>
          </Item>
        )}
      />
    </div>
  );
}

export function ReportTabContent() {
  const { data: visits, isPending, isError, error } = useFieldVisits();

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Report</CardTitle>
        <CardDescription className="hidden sm:block">
          Build a read-only view with filters and grouping for field visits.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {isPending && visits === undefined ? <DataTableSkeleton /> : null}

        {isError && visits === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {visits !== undefined ? <ReportReady visits={visits} /> : null}
      </PageCardContent>
    </PageCard>
  );
}
