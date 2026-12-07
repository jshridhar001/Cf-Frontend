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
import type { ActivityReportTableFeatures } from '@/features/field-operations/lib/report/report-table-features';
import { formatActivityReportDateTime } from '@/features/field-operations/lib/report/format-report-date';
import type { Plantation } from '@/features/field-operations/plantation/types';
import { formatUpTo2Decimals } from '@/lib/format-number';

const columnHelper = createColumnHelper<ActivityReportTableFeatures, Plantation>();

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

export const PLANTATION_SUM_COLUMN_IDS = new Set(['bags', 'acres']);
export const PLANTATION_DECIMAL_COLUMN_IDS = new Set(['acres']);
export const PLANTATION_DATE_COLUMN_IDS = new Set(['startDate', 'endDate']);

export function createPlantationReportColumns() {
  return columnHelper.columns([
    columnHelper.accessor((row) => row.field.farmer.family?.name ?? '', {
      id: 'family',
      header: 'Family',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Family' },
      cell: ({ row }) => (
        <ReportFamilyLink
          familyId={row.original.field.farmer.family?.id}
          name={row.original.field.farmer.family?.name}
        />
      ),
    }),
    columnHelper.accessor((row) => row.field.farmer.name, {
      id: 'farmer',
      header: 'Farmer',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Farmer' },
      cell: ({ row }) => (
        <ReportFarmerLink
          farmerId={row.original.field.farmer.id}
          name={row.original.field.farmer.name}
        />
      ),
    }),
    columnHelper.accessor((row) => row.field.farmer.station.name, {
      id: 'station',
      header: 'Station',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Station' },
    }),
    columnHelper.accessor((row) => row.field.name, {
      id: 'field',
      header: 'Field',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Field' },
      cell: ({ row }) => (
        <ReportFieldLink
          farmerId={row.original.field.farmer.id}
          fieldId={row.original.field.id}
          name={row.original.field.name}
        />
      ),
    }),
    columnHelper.accessor((row) => row.field.assignedOfficer.name, {
      id: 'officer',
      header: 'Assigned officer',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Assigned officer' },
    }),
    columnHelper.accessor((row) => row.variety.name, {
      id: 'variety',
      header: 'Variety',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Variety' },
    }),
    columnHelper.accessor((row) => row.size.name, {
      id: 'size',
      header: 'Size',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Size' },
    }),
    columnHelper.accessor((row) => numberValue(row.bagCount), {
      id: 'bags',
      header: 'Bags',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: 'sum',
      meta: { filterLabel: 'Bags' },
      cell: ({ row }) => <span className="tabular-nums">{row.original.bagCount}</span>,
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportInteger)}
        </span>
      ),
    }),
    columnHelper.accessor((row) => numberValue(row.acresPlanted), {
      id: 'acres',
      header: 'Acres planted',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      aggregationFn: 'sum',
      meta: { filterLabel: 'Acres planted' },
      cell: ({ row }) => (
        <span className="tabular-nums">{formatUpTo2Decimals(row.original.acresPlanted)}</span>
      ),
      aggregatedCell: ({ getValue }) => (
        <span className="font-semibold tabular-nums">
          {formatAggregatedNumber(getValue(), formatReportDecimal)}
        </span>
      ),
    }),
    columnHelper.accessor('startDate', {
      header: 'Start date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Start date' },
      cell: ({ row }) => <ActivityReportDateCell value={row.original.startDate} />,
    }),
    columnHelper.accessor((row) => row.endDate ?? '', {
      id: 'endDate',
      header: 'End date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'End date' },
      cell: ({ row }) => <ActivityReportDateCell value={row.original.endDate} />,
    }),
    columnHelper.accessor((row) => row.createdBy.name, {
      id: 'createdBy',
      header: 'Created by',
      sortFn: 'text',
      filterFn: 'selectedValues',
      enableGrouping: true,
      meta: { filterLabel: 'Created by' },
    }),
    columnHelper.accessor('createdAt', {
      header: 'system_entry_date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'system_entry_date' },
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-sm text-muted-foreground">
          {formatActivityReportDateTime(row.original.createdAt) ?? emptyValue()}
        </span>
      ),
    }),
  ]);
}
