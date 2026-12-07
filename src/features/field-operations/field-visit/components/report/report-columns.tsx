import { createColumnHelper } from '@tanstack/react-table';
import {
  ReportFamilyLink,
  ReportFarmerLink,
  ReportFieldLink,
} from '@/features/field-operations/components/report/report-entity-links';
import type { FieldVisit } from '@/features/field-operations/field-visit/types';
import { ActivityReportDateCell } from '@/features/field-operations/components/report/activity-report-date-cell';
import { formatActivityReportDateTime } from '@/features/field-operations/lib/report/format-report-date';
import type { ActivityReportTableFeatures } from '@/features/field-operations/lib/report/report-table-features';

const columnHelper = createColumnHelper<ActivityReportTableFeatures, FieldVisit>();

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

export const FIELD_VISIT_SUM_COLUMN_IDS = new Set<string>();
export const FIELD_VISIT_DATE_COLUMN_IDS = new Set(['startDate', 'endDate']);

export function createFieldVisitReportColumns() {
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
    columnHelper.accessor('startDate', {
      header: 'Start date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Start date' },
      cell: ({ row }) => <ActivityReportDateCell value={row.original.startDate} />,
    }),
    columnHelper.accessor('endDate', {
      header: 'End date',
      sortFn: 'alphanumeric',
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'End date' },
      cell: ({ row }) => <ActivityReportDateCell value={row.original.endDate} />,
    }),
    columnHelper.accessor((row) => row.observations ?? '', {
      id: 'observations',
      header: 'Observations',
      enableSorting: false,
      enableGrouping: false,
      enableColumnFilter: false,
      meta: { filterLabel: 'Observations' },
      cell: ({ row }) => (
        <span
          className="block max-w-xs truncate text-sm text-muted-foreground"
          title={row.original.observations}
        >
          {row.original.observations || emptyValue()}
        </span>
      ),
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
