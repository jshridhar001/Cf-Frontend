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
import { useIrrigations } from '@/features/field-operations/irrigation/api/use-irrigations';
import {
  createIrrigationReportColumns,
  IRRIGATION_DATE_COLUMN_IDS,
  IRRIGATION_SUM_COLUMN_IDS,
} from '@/features/field-operations/irrigation/components/report/report-columns';
import { formatActivityReportDate } from '@/features/field-operations/lib/report/format-report-date';
import { irrigationReportColumnPreferences } from '@/features/field-operations/irrigation/lib/report-column-preferences';
import type { Irrigation } from '@/features/field-operations/irrigation/types';
import { getApiErrorMessage } from '@/lib/api-client';
import type { ReportDateBasisOption } from '@/lib/report-date-range';

const ROW_NOUN = { singular: 'irrigation', plural: 'irrigations' } as const;

const IRRIGATION_DATE_BASIS_OPTIONS: ReadonlyArray<ReportDateBasisOption> = [
  { value: 'createdAt', label: 'system_entry_date' },
  { value: 'activityDate', label: 'Start date' },
];

const EXCEL_CONFIG = {
  title: 'Irrigation Report',
  sheetName: 'Irrigations',
  fileNamePrefix: 'irrigation-report',
  rowNoun: ROW_NOUN,
  sumColumnIds: IRRIGATION_SUM_COLUMN_IDS,
  dateColumnIds: IRRIGATION_DATE_COLUMN_IDS,
  columnWidths: {
    family: 22,
    farmer: 26,
    station: 18,
    field: 18,
    officer: 22,
    cycle: 10,
    startDate: 14,
    endDate: 14,
    createdBy: 20,
    createdAt: 22,
  },
};

function ReportReady({ irrigations }: { irrigations: Irrigation[] }) {
  const columns = useMemo(() => createIrrigationReportColumns(), []);
  const dateAccessors = useMemo(
    () => ({
      createdAt: (row: Irrigation) => row.createdAt,
      activityDate: (row: Irrigation) => row.startDate,
    }),
    [],
  );
  const table = useActivityReportTable({
    data: irrigations,
    columns,
    preferences: irrigationReportColumnPreferences,
    dateAccessors,
    dateBasisOptions: IRRIGATION_DATE_BASIS_OPTIONS,
  });
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <ActivityReportActions
        table={table}
        preferences={irrigationReportColumnPreferences}
        excelConfig={EXCEL_CONFIG}
        displayedRowCount={displayedRowCount}
        rowNoun={ROW_NOUN}
      />
      <ActivityReportTableView
        table={table}
        rowNoun={ROW_NOUN}
        sumColumnIds={IRRIGATION_SUM_COLUMN_IDS}
        onDisplayedRowCountChange={setDisplayedRowCount}
        renderMobileItem={(irrigation) => (
          <Item variant="outline" size="sm" className="items-start">
            <ItemHeader className="gap-3">
              <ItemContent className="min-w-0">
                <ItemTitle>
                  <ReportFarmerLink
                    farmerId={irrigation.field.farmer.id}
                    name={irrigation.field.farmer.name}
                  />
                </ItemTitle>
                <ItemDescription className="flex flex-wrap items-center gap-x-1">
                  <span>{irrigation.field.farmer.station.name}</span>
                  {irrigation.field.farmer.family ? (
                    <>
                      <span>·</span>
                      <ReportFamilyLink
                        familyId={irrigation.field.farmer.family.id}
                        name={irrigation.field.farmer.family.name}
                      />
                    </>
                  ) : null}
                  <span>·</span>
                  <ReportFieldLink
                    farmerId={irrigation.field.farmer.id}
                    fieldId={irrigation.field.id}
                    name={irrigation.field.name}
                  />
                </ItemDescription>
              </ItemContent>
            </ItemHeader>
            <ItemContent>
              <ItemDescription>Cycle {irrigation.cycleNumber}</ItemDescription>
              <ItemDescription>
                {formatActivityReportDate(irrigation.startDate) ?? '—'} →{' '}
                {formatActivityReportDate(irrigation.endDate) ?? '—'}
              </ItemDescription>
            </ItemContent>
          </Item>
        )}
      />
    </div>
  );
}

export function ReportTabContent() {
  const { data: irrigations, isPending, isError, error } = useIrrigations();

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Report</CardTitle>
        <CardDescription className="hidden sm:block">
          Build a read-only view with filters and grouping for irrigation rounds.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {isPending && irrigations === undefined ? <DataTableSkeleton /> : null}

        {isError && irrigations === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {irrigations !== undefined ? <ReportReady irrigations={irrigations} /> : null}
      </PageCardContent>
    </PageCard>
  );
}
