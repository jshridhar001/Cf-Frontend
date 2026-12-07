import { createColumnHelper } from '@tanstack/react-table';
import {
  ReportFamilyLink,
  ReportFarmerLink,
  ReportFieldLink,
} from '@/features/field-operations/components/report/report-entity-links';
import { ActivityReportDateCell } from '@/features/field-operations/components/report/activity-report-date-cell';
import {
  formatAggregatedNumber,
  formatReportDecimal,
  formatReportInteger,
  numberValue,
} from '@/features/field-operations/lib/report/report-aggregates';
import { formatActivityReportDateTime } from '@/features/field-operations/lib/report/format-report-date';
import type { ActivityReportTableFeatures } from '@/features/field-operations/lib/report/report-table-features';
import { formatTuberRecords } from '@/features/field-operations/strip-test/lib/format-strip-test';
import type { StripTestTableRow } from '@/features/field-operations/strip-test/types';
import { formatUpTo2Decimals } from '@/lib/format-number';

const columnHelper = createColumnHelper<ActivityReportTableFeatures, StripTestTableRow>();

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

export const STRIP_TEST_SUM_COLUMN_IDS = new Set(['plants', 'length', 'width', 'stems']);
export const STRIP_TEST_DECIMAL_COLUMN_IDS = new Set(['length', 'width', 'stems']);
export const STRIP_TEST_DATE_COLUMN_IDS = new Set(['startDate', 'endDate']);

export function createStripTestReportColumns() {
  return columnHelper.columns([
    columnHelper.accessor((row) => row.group.field.farmer.family?.name ?? '', {
      id: 'family',
      header: 'Family',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Family' },
      cell: ({ row }) => (
        <ReportFamilyLink
          familyId={row.original.group.field.farmer.family?.id}
          name={row.original.group.field.farmer.family?.name}
        />
      ),
    }),
    columnHelper.accessor((row) => row.group.field.farmer.name, {
      id: 'farmer',
      header: 'Farmer',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Farmer' },
      cell: ({ row }) => (
        <ReportFarmerLink
          farmerId={row.original.group.field.farmer.id}
          name={row.original.group.field.farmer.name}
        />
      ),
    }),
    columnHelper.accessor((row) => row.group.field.farmer.station.name, {
      id: 'station',
      header: 'Station',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Station' },
    }),
    columnHelper.accessor((row) => row.group.field.name, {
      id: 'field',
      header: 'Field',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Field' },
      cell: ({ row }) => (
        <ReportFieldLink
          farmerId={row.original.group.field.farmer.id}
          fieldId={row.original.group.field.id}
          name={row.original.group.field.name}
        />
      ),
    }),
    columnHelper.accessor((row) => row.group.field.assignedOfficer.name, {
      id: 'officer',
      header: 'Assigned officer',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Assigned officer' },
    }),
    columnHelper.accessor((row) => row.group.name, {
      id: 'group',
      header: 'Group',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Group' },
    }),
    columnHelper.accessor((row) => row.strip.startDate, {
      id: 'startDate',
      header: 'Start date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Start date' },
      cell: ({ row }) => <ActivityReportDateCell value={row.original.strip.startDate} />,
    }),
    columnHelper.accessor((row) => row.strip.endDate, {
      id: 'endDate',
      header: 'End date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'End date' },
      cell: ({ row }) => <ActivityReportDateCell value={row.original.strip.endDate} />,
    }),
    columnHelper.accessor((row) => numberValue(row.strip.stripLength), {
      id: 'length',
      header: 'Length',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: 'sum',
      meta: { filterLabel: 'Length' },
      cell: ({ row }) => (
        <span className="tabular-nums">{formatUpTo2Decimals(row.original.strip.stripLength)}</span>
      ),
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportDecimal)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => numberValue(row.strip.stripWidth), {
      id: 'width',
      header: 'Width',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: 'sum',
      meta: { filterLabel: 'Width' },
      cell: ({ row }) => (
        <span className="tabular-nums">{formatUpTo2Decimals(row.original.strip.stripWidth)}</span>
      ),
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportDecimal)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => numberValue(row.strip.numberOfPlants), {
      id: 'plants',
      header: 'Plants',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: 'sum',
      meta: { filterLabel: 'Plants' },
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.strip.numberOfPlants}</span>
      ),
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportInteger)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => numberValue(row.strip.stemsPerPlant), {
      id: 'stems',
      header: 'Stems',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: 'sum',
      meta: { filterLabel: 'Stems' },
      cell: ({ row }) => {
        const stems = row.original.strip.stemsPerPlant;
        return stems == null ? (
          emptyValue()
        ) : (
          <span className="tabular-nums">{formatUpTo2Decimals(stems)}</span>
        );
      },
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportDecimal)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => formatTuberRecords(row.strip.tuberRecords) ?? '', {
      id: 'tubers',
      header: 'Tubers',
      sortFn: 'text',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Tubers' },
      cell: ({ row }) => formatTuberRecords(row.original.strip.tuberRecords) ?? emptyValue(),
    }),
    columnHelper.accessor((row) => row.strip.createdBy.name, {
      id: 'createdBy',
      header: 'Created by',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Created by' },
    }),
    columnHelper.accessor((row) => row.strip.createdAt, {
      id: 'createdAt',
      header: 'system_entry_date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'system_entry_date' },
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-sm text-muted-foreground">
          {formatActivityReportDateTime(row.original.strip.createdAt) ?? emptyValue()}
        </span>
      ),
    }),
  ]);
}
