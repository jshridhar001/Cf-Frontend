import { type ColumnDef, createColumnHelper } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import { Num, Text } from '@/features/cf-report/components/cf-cells';
import { formatReportDate } from '@/features/cf-report/lib/format-cf-report';
import type {
  FieldLaneId,
  FieldLaneItems,
} from '@/features/field-operations/fields/lib/build-field-grid';
import type { FieldMaster } from '@/features/field-operations/fields/types';
import { formatActivityReportDateTime } from '@/features/field-operations/lib/report/format-report-date';
import type { ActivityReportTableFeatures } from '@/features/field-operations/lib/report/report-table-features';

export type FieldLeafSpec = {
  id: string;
  header: string;
  lane: FieldLaneId;
  render: (item: never) => ReactNode;
  align?: 'right';
  wrap?: boolean;
  sortValue?: (field: FieldMaster) => string;
  sortFn?: 'text' | 'alphanumeric';
  columnClass?: string;
  filterable?: boolean;
  filterLabel?: string;
  groupable?: boolean;
};

export type FieldGroupSpec = {
  lane: FieldLaneId;
  title: string;
  columns: FieldLeafSpec[];
};

type Options = Pick<
  FieldLeafSpec,
  | 'align'
  | 'wrap'
  | 'sortValue'
  | 'sortFn'
  | 'columnClass'
  | 'filterable'
  | 'filterLabel'
  | 'groupable'
>;

function uniqueSortedNames(values: string[]) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b)).join(', ');
}

function col<L extends FieldLaneId>(
  lane: L,
  key: string,
  header: string,
  render: (item: FieldLaneItems[L]) => ReactNode,
  options: Options = {},
): FieldLeafSpec {
  return {
    id: `${lane}_${key}`,
    header,
    lane,
    render: render as FieldLeafSpec['render'],
    ...options,
  };
}

const right: Options = { align: 'right' };
const wrap: Options = { wrap: true };

function date(value: string | null | undefined) {
  return <Text value={formatReportDate(value)} />;
}

function stripColumns(lane: 'stripTestPre' | 'stripTestPost'): FieldLeafSpec[] {
  return [
    col(lane, 'group', 'Group', (row) => <Text value={row.groupName} />),
    col(lane, 'start', 'Start', (row) => date(row.strip.startDate)),
    col(lane, 'end', 'End', (row) => date(row.strip.endDate)),
    col(lane, 'length', 'Strip length', (row) => <Num value={row.strip.stripLength} />, right),
    col(lane, 'width', 'Strip width', (row) => <Num value={row.strip.stripWidth} />, right),
    col(lane, 'plants', 'Plants', (row) => <Num value={row.strip.numberOfPlants} />, right),
    col(lane, 'stems', 'Stems per plant', (row) => <Num value={row.strip.stemsPerPlant} />, right),
    col(lane, 'remarks', 'Remarks', (row) => <Text value={row.strip.remarks} />, wrap),
  ];
}

function tuberColumns(lane: 'tuberPre' | 'tuberPost'): FieldLeafSpec[] {
  return [
    col(lane, 'size', 'Tuber size', ({ tuber }) => <Text value={tuber.tuberSize.name} />),
    col(lane, 'quantity', 'Quantity', ({ tuber }) => <Num value={tuber.quantity} />, right),
    col(lane, 'weight', 'Weight (kg)', ({ tuber }) => <Num value={tuber.weightKg} />, right),
  ];
}

export const FIELD_REPORT_GROUPS: FieldGroupSpec[] = [
  {
    lane: 'field',
    title: 'Field',
    columns: [
      col('field', 'name', 'Field', (field) => <span className="font-medium">{field.name}</span>, {
        sortValue: (field) => field.name,
        sortFn: 'text',
        columnClass: 'min-w-96',
        filterable: true,
        filterLabel: 'Field',
      }),
      col('field', 'farmer', 'Farmer', (field) => <Text value={field.farmer.name} />, {
        sortValue: (field) => field.farmer.name,
        sortFn: 'text',
        filterable: true,
        filterLabel: 'Farmer',
        groupable: true,
      }),
      col(
        'field',
        'station',
        'Station',
        (field) => <Text value={field.farmer.station?.name} />,
        {
          sortValue: (field) => field.farmer.station?.name ?? '',
          sortFn: 'text',
          filterable: true,
          filterLabel: 'Station',
          groupable: true,
        },
      ),
      col('field', 'officer', 'Officer', (field) => <Text value={field.assignedOfficer.name} />, {
        sortValue: (field) => field.assignedOfficer.name,
        sortFn: 'text',
        filterable: true,
        filterLabel: 'Officer',
        groupable: true,
      }),
      col('field', 'acres', 'Acres', (field) => <Num value={field.acres} />, {
        ...right,
        sortValue: (field) => field.acres,
        sortFn: 'alphanumeric',
        filterable: true,
        filterLabel: 'Acres',
      }),
      col(
        'field',
        'system_entry_date',
        'system_entry_date',
        (field) => (
          <span className="whitespace-nowrap text-sm text-muted-foreground">
            {formatActivityReportDateTime(field.createdAt) ?? '—'}
          </span>
        ),
        {
          sortValue: (field) => field.createdAt,
          sortFn: 'alphanumeric',
        },
      ),
      col('field', 'map', 'Map', () => null),
    ],
  },
  {
    lane: 'plantation',
    title: 'Plantation',
    columns: [
      col(
        'plantation',
        'variety',
        'Variety',
        (plantation) => <Text value={plantation.variety.name} />,
        {
          sortValue: (field) =>
            uniqueSortedNames(field.plantations.map((plantation) => plantation.variety.name)),
          sortFn: 'text',
          filterable: true,
          filterLabel: 'Variety',
          groupable: true,
        },
      ),
      col('plantation', 'size', 'Size', (plantation) => <Text value={plantation.size.name} />, {
        sortValue: (field) =>
          uniqueSortedNames(field.plantations.map((plantation) => plantation.size.name)),
        sortFn: 'text',
        filterable: true,
        filterLabel: 'Seed size',
        groupable: true,
      }),
      col('plantation', 'bags', 'Bags', (plantation) => <Num value={plantation.bagCount} />, right),
      col(
        'plantation',
        'acres',
        'Acres planted',
        (plantation) => <Num value={plantation.acresPlanted} />,
        right,
      ),
      col('plantation', 'start', 'Start', (plantation) => date(plantation.startDate)),
      col('plantation', 'end', 'End', (plantation) => date(plantation.endDate)),
      col(
        'plantation',
        'remarks',
        'Remarks',
        (plantation) => <Text value={plantation.remarks} />,
        wrap,
      ),
    ],
  },
  {
    lane: 'irrigation',
    title: 'Irrigation',
    columns: [
      col(
        'irrigation',
        'cycle',
        'Cycle',
        (irrigation) => <Num value={irrigation.cycleNumber} />,
        right,
      ),
      col('irrigation', 'start', 'Start', (irrigation) => date(irrigation.startDate)),
      col('irrigation', 'end', 'End', (irrigation) => date(irrigation.endDate)),
      col(
        'irrigation',
        'remarks',
        'Remarks',
        (irrigation) => <Text value={irrigation.remarks} />,
        wrap,
      ),
    ],
  },
  {
    lane: 'rouging',
    title: 'Rouging',
    columns: [
      col('rouging', 'start', 'Start', (rouging) => date(rouging.startDate)),
      col('rouging', 'end', 'End', (rouging) => date(rouging.endDate)),
      col(
        'rouging',
        'virus',
        'Virus plants removed',
        (rouging) => <Num value={rouging.virusInfectedPlantsRemoved} />,
        right,
      ),
      col(
        'rouging',
        'offVariety',
        'Off-variety removal',
        (rouging) => <Num value={rouging.offVarietyTypeRemoval} />,
        right,
      ),
      col('rouging', 'remarks', 'Remarks', (rouging) => <Text value={rouging.remarks} />, wrap),
    ],
  },
  {
    lane: 'dehaulming',
    title: 'Dehaulming',
    columns: [
      col('dehaulming', 'start', 'Start', (dehaulming) => date(dehaulming.startDate)),
      col('dehaulming', 'end', 'End', (dehaulming) => date(dehaulming.endDate)),
      col(
        'dehaulming',
        'remarks',
        'Remarks',
        (dehaulming) => <Text value={dehaulming.remarks} />,
        wrap,
      ),
    ],
  },
  {
    lane: 'stripTestPre',
    title: 'Strip test pre-dehaulming',
    columns: stripColumns('stripTestPre'),
  },
  {
    lane: 'tuberPre',
    title: 'Pre-dehaulming tubers',
    columns: tuberColumns('tuberPre'),
  },
  {
    lane: 'stripTestPost',
    title: 'Strip test post-dehaulming',
    columns: stripColumns('stripTestPost'),
  },
  {
    lane: 'tuberPost',
    title: 'Post-dehaulming tubers',
    columns: tuberColumns('tuberPost'),
  },
  {
    lane: 'fieldVisit',
    title: 'Field visit',
    columns: [
      col('fieldVisit', 'start', 'Start', (visit) => date(visit.startDate)),
      col('fieldVisit', 'end', 'End', (visit) => date(visit.endDate)),
      col(
        'fieldVisit',
        'observations',
        'Observations',
        (visit) => <Text value={visit.observations} />,
        wrap,
      ),
      col('fieldVisit', 'by', 'Created by', (visit) => <Text value={visit.createdBy.name} />),
    ],
  },
];

export const FIELD_LEAF_SPECS = new Map<string, FieldLeafSpec>(
  FIELD_REPORT_GROUPS.flatMap((group) => group.columns).map((spec) => [spec.id, spec]),
);

export const FIELD_COLUMN_GROUP_TITLE = new Map<string, string>(
  FIELD_REPORT_GROUPS.flatMap((group) =>
    group.columns.map((column) => [column.id, group.title] as const),
  ),
);

export const FIELD_MAP_COLUMN_ID = 'field_map';

export const FIELDS_DECIMAL_COLUMN_IDS = new Set([
  'field_acres',
  'plantation_acres',
  'stripTestPre_length',
  'stripTestPre_width',
  'stripTestPost_length',
  'stripTestPost_width',
  'tuberPre_weight',
  'tuberPost_weight',
  'rouging_virus',
  'rouging_offVariety',
]);

const columnHelper = createColumnHelper<ActivityReportTableFeatures, FieldMaster>();

function leafColumn(spec: FieldLeafSpec) {
  const shared = {
    id: spec.id,
    header: spec.header,
    enableGrouping: Boolean(spec.groupable),
    enableColumnFilter: Boolean(spec.filterable),
    meta: spec.filterLabel ? { filterLabel: spec.filterLabel } : undefined,
  };

  if (spec.id === FIELD_MAP_COLUMN_ID) {
    return columnHelper.display({
      ...shared,
      enableSorting: false,
      enableColumnFilter: false,
      enableGrouping: false,
    });
  }

  if (spec.sortValue) {
    return columnHelper.accessor(spec.sortValue, {
      ...shared,
      sortFn: spec.sortFn ?? 'text',
      filterFn: spec.filterable ? 'selectedValues' : undefined,
    });
  }

  return columnHelper.display({
    ...shared,
    enableSorting: false,
    enableGrouping: false,
  });
}

export const fieldReportColumns: ColumnDef<ActivityReportTableFeatures, FieldMaster>[] =
  FIELD_REPORT_GROUPS.map((group) =>
    columnHelper.group({
      id: `group_${group.lane}`,
      header: group.title,
      enableSorting: false,
      columns: columnHelper.columns(group.columns.map(leafColumn)),
    }),
  );
