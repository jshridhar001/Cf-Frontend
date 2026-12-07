import type { ColumnVisibilityState } from '@tanstack/react-table';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Button } from '@/components/ui/button';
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
  formatReportInteger,
  sumNumericField,
} from '@/features/field-operations/lib/report/report-aggregates';
import { usePlantations } from '@/features/field-operations/plantation/api/use-plantations';
import {
  createPlantationReportColumns,
  PLANTATION_DATE_COLUMN_IDS,
  PLANTATION_DECIMAL_COLUMN_IDS,
  PLANTATION_SUM_COLUMN_IDS,
} from '@/features/field-operations/plantation/components/report/report-columns';
import { formatActivityReportDate } from '@/features/field-operations/lib/report/format-report-date';
import { plantationReportColumnPreferences } from '@/features/field-operations/plantation/lib/report-column-preferences';
import type { Plantation } from '@/features/field-operations/plantation/types';
import { getApiErrorMessage } from '@/lib/api-client';
import { formatUpTo2Decimals } from '@/lib/format-number';
import type { ReportDateBasisOption } from '@/lib/report-date-range';

type QuantityMode = 'all' | 'bags' | 'acres';

const BAG_COLUMN_IDS = ['bags'] as const;
const ACRE_COLUMN_IDS = ['acres'] as const;
const UNIT_COLUMN_IDS = [...BAG_COLUMN_IDS, ...ACRE_COLUMN_IDS];

const ROW_NOUN = { singular: 'plantation', plural: 'plantations' } as const;

const PLANTATION_DATE_BASIS_OPTIONS: ReadonlyArray<ReportDateBasisOption> = [
  { value: 'createdAt', label: 'system_entry_date' },
  { value: 'activityDate', label: 'Start date' },
];

const EXCEL_CONFIG = {
  title: 'Plantation Report',
  sheetName: 'Plantations',
  fileNamePrefix: 'plantation-report',
  rowNoun: ROW_NOUN,
  sumColumnIds: PLANTATION_SUM_COLUMN_IDS,
  decimalColumnIds: PLANTATION_DECIMAL_COLUMN_IDS,
  dateColumnIds: PLANTATION_DATE_COLUMN_IDS,
  columnWidths: {
    family: 22,
    farmer: 26,
    station: 18,
    field: 18,
    officer: 22,
    variety: 16,
    size: 12,
    bags: 10,
    acres: 12,
    startDate: 14,
    endDate: 14,
    createdBy: 20,
    createdAt: 22,
  },
  sumValue: (columnId: string, leaves: unknown[]) => {
    const rows = leaves as Plantation[];
    if (columnId === 'bags') return sumNumericField(rows, (row) => row.bagCount);
    if (columnId === 'acres') return sumNumericField(rows, (row) => row.acresPlanted);
    return null;
  },
};

function ReportReady({ plantations }: { plantations: Plantation[] }) {
  const [quantityMode, setQuantityMode] = useState<QuantityMode>('all');
  const visiblePlantations = useMemo(() => {
    if (quantityMode === 'bags') {
      return plantations.filter((plantation) => plantation.bagCount != null);
    }
    if (quantityMode === 'acres') {
      return plantations.filter((plantation) => plantation.acresPlanted != null);
    }
    return plantations;
  }, [plantations, quantityMode]);

  const columns = useMemo(() => createPlantationReportColumns(), []);
  const dateAccessors = useMemo(
    () => ({
      createdAt: (row: Plantation) => row.createdAt,
      activityDate: (row: Plantation) => row.startDate,
    }),
    [],
  );
  const table = useActivityReportTable({
    data: visiblePlantations,
    columns,
    preferences: plantationReportColumnPreferences,
    dateAccessors,
    dateBasisOptions: PLANTATION_DATE_BASIS_OPTIONS,
  });
  const tableRef = useRef(table);
  tableRef.current = table;
  const unitColumnSnapshotRef = useRef<ColumnVisibilityState | null>(null);
  const [displayedRowCount, setDisplayedRowCount] = useState<number | null>(null);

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

  const filteredLeaves = table
    .getFilteredRowModel()
    .flatRows.filter((row) => !row.getIsGrouped())
    .map((row) => row.original);
  const bagsTotal = sumNumericField(filteredLeaves, (row) => row.bagCount);
  const acresTotal = sumNumericField(filteredLeaves, (row) => row.acresPlanted);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <ActivityReportActions
        table={table}
        preferences={plantationReportColumnPreferences}
        excelConfig={EXCEL_CONFIG}
        displayedRowCount={displayedRowCount}
        rowNoun={ROW_NOUN}
        extraActions={
          <>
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
          </>
        }
      />
      <ActivityReportTableView
        table={table}
        rowNoun={ROW_NOUN}
        sumColumnIds={PLANTATION_SUM_COLUMN_IDS}
        onDisplayedRowCountChange={setDisplayedRowCount}
        renderFooterCell={(columnId, index) => {
          if (index === 0) return 'Total';
          if (columnId === 'bags') return formatReportInteger(bagsTotal);
          if (columnId === 'acres') return formatReportDecimal(acresTotal);
          return null;
        }}
        mobileTotals={
          <>
            <span className="font-medium">Total</span>
            <span className="text-muted-foreground">
              {' '}
              · {formatReportDecimal(acresTotal)} acres · {formatReportInteger(bagsTotal)} bags
            </span>
          </>
        }
        renderMobileItem={(plantation) => (
          <Item variant="outline" size="sm" className="items-start">
            <ItemHeader className="gap-3">
              <ItemContent className="min-w-0">
                <ItemTitle>
                  <ReportFarmerLink
                    farmerId={plantation.field.farmer.id}
                    name={plantation.field.farmer.name}
                  />
                </ItemTitle>
                <ItemDescription className="flex flex-wrap items-center gap-x-1">
                  <span>{plantation.field.farmer.station.name}</span>
                  {plantation.field.farmer.family ? (
                    <>
                      <span>·</span>
                      <ReportFamilyLink
                        familyId={plantation.field.farmer.family.id}
                        name={plantation.field.farmer.family.name}
                      />
                    </>
                  ) : null}
                  <span>·</span>
                  <ReportFieldLink
                    farmerId={plantation.field.farmer.id}
                    fieldId={plantation.field.id}
                    name={plantation.field.name}
                  />
                </ItemDescription>
              </ItemContent>
            </ItemHeader>
            <ItemContent>
              <ItemDescription>
                {plantation.variety.name} · {plantation.size.name}
              </ItemDescription>
              <ItemDescription>
                {plantation.bagCount} bags · {formatUpTo2Decimals(plantation.acresPlanted)} acres
              </ItemDescription>
              <ItemDescription>
                {formatActivityReportDate(plantation.startDate) ?? '—'}
                {plantation.endDate
                  ? ` → ${formatActivityReportDate(plantation.endDate) ?? '—'}`
                  : ''}
              </ItemDescription>
            </ItemContent>
          </Item>
        )}
      />
    </div>
  );
}

export function ReportTabContent() {
  const { data: plantations, isPending, isError, error } = usePlantations();

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Report</CardTitle>
        <CardDescription className="hidden sm:block">
          Build a read-only view with filters, grouping, and bag/acre totals.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {isPending && plantations === undefined ? <DataTableSkeleton /> : null}

        {isError && plantations === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {plantations !== undefined ? <ReportReady plantations={plantations} /> : null}
      </PageCardContent>
    </PageCard>
  );
}
