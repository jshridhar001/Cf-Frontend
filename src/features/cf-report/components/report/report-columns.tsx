import { type ColumnDef, createColumnHelper } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import { Muted, Num, StatusBadge, Text } from '@/features/cf-report/components/cf-cells';
import type { LaneId, LaneItems } from '@/features/cf-report/lib/build-farmer-grid';
import {
  formatEnumLabel,
  formatReportDate,
  formatReportDateTime,
} from '@/features/cf-report/lib/format-cf-report';
import type { CfFarmerEntry } from '@/features/cf-report/types';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';

/**
 * Every leaf column belongs to one lane (see `buildFarmerGrid`). The same spec drives the table
 * header (through TanStack column defs) and the body cells (through `render`).
 */
export type LeafSpec = {
  id: string;
  header: string;
  lane: LaneId;
  render: (item: never) => ReactNode;
  align?: 'right';
  /** Let long text wrap instead of forcing one line. */
  wrap?: boolean;
  /** Farmer-level columns only: lets the farmer blocks be sorted by this value. */
  sortValue?: (entry: CfFarmerEntry) => string;
  sortFn?: 'text' | 'alphanumeric';
  /** Tailwind classes that pin the column to the left edge while scrolling sideways. */
  sticky?: string;
};

export type GroupSpec = {
  lane: LaneId;
  title: string;
  columns: LeafSpec[];
};

type Options = Pick<LeafSpec, 'align' | 'wrap' | 'sortValue' | 'sortFn' | 'sticky'>;

function col<L extends LaneId>(
  lane: L,
  key: string,
  header: string,
  render: (item: LaneItems[L]) => ReactNode,
  options: Options = {},
): LeafSpec {
  return { id: `${lane}_${key}`, header, lane, render: render as LeafSpec['render'], ...options };
}

const right: Options = { align: 'right' };
const wrap: Options = { wrap: true };

function date(value: string | null | undefined) {
  return <Text value={formatReportDate(value)} />;
}

function dateTime(value: string | null | undefined) {
  return <Text value={formatReportDateTime(value)} />;
}

function enumText(value: string | null | undefined) {
  return <Text value={formatEnumLabel(value)} />;
}

export const REPORT_GROUPS: GroupSpec[] = [
  {
    lane: 'farmer',
    title: 'Farmer',
    columns: [
      col('farmer', 'family', 'Family', (e) => <Text value={e.farmer.family?.name} />, {
        sticky: 'left-0 w-44 min-w-44 max-w-44',
      }),
      col('farmer', 'name', 'Farmer', (e) => <span className="font-medium">{e.farmer.name}</span>, {
        sortValue: (e) => e.farmer.name,
        sortFn: 'text',
        sticky: 'left-44 min-w-48',
      }),
      col('farmer', 'account', 'Account no.', (e) => <Text value={e.farmer.accountNumber} />, {
        sortValue: (e) => e.farmer.accountNumber,
        sortFn: 'alphanumeric',
      }),
      col('farmer', 'station', 'Station', (e) => <Text value={e.farmer.station.name} />, {
        sortValue: (e) => e.farmer.station.name,
        sortFn: 'text',
      }),
    ],
  },
  {
    lane: 'contract',
    title: 'Seed contracted',
    columns: [
      col('contract', 'date', 'Contract date', (c) => date(c.contractDate)),
      col('contract', 'requisitionDate', 'Requisition date', (c) => date(c.requisitionDate)),
      col('contract', 'variety', 'Variety', (c) => <Text value={c.variety.name} />),
      col('contract', 'status', 'Status', (c) => <StatusBadge status={c.status} />),
      col(
        'contract',
        'requestedBags',
        'Contracted bags',
        (c) => <Num value={c.requestedBags} />,
        right,
      ),
      col(
        'contract',
        'requestedAcres',
        'Contracted acres',
        (c) => <Num value={c.requestedAcres} />,
        right,
      ),
      col(
        'contract',
        'fulfilledBags',
        'Fulfilled (DB) bags',
        (c) => <Num value={c.fulfilledBags} />,
        right,
      ),
      col(
        'contract',
        'fulfilledAcres',
        'Fulfilled (DB) acres',
        (c) => <Num value={c.fulfilledAcres} />,
        right,
      ),
      col(
        'contract',
        'dispatchedBags',
        'Dispatched bags',
        (c) => <Num value={c.dispatchedBags} />,
        right,
      ),
      col(
        'contract',
        'dispatchedAcres',
        'Dispatched acres',
        (c) => <Num value={c.dispatchedAcres} />,
        right,
      ),
      col(
        'contract',
        'remainingBags',
        'Remaining to dispatch bags',
        (c) => <Num value={c.remainingBags} />,
        right,
      ),
      col(
        'contract',
        'remainingAcres',
        'Remaining to dispatch acres',
        (c) => <Num value={c.remainingAcres} />,
        right,
      ),
      col(
        'contract',
        'remainingToRequestBags',
        'Remaining to request bags',
        (c) => <Num value={c.remainingToRequestBags} />,
        right,
      ),
      col(
        'contract',
        'remainingToRequestAcres',
        'Remaining to request acres',
        (c) => <Num value={c.remainingToRequestAcres} />,
        right,
      ),
      col('contract', 'sizes', 'Dispatched sizes', (c) =>
        c.dispatchedSizes.length > 0 ? (
          <div className="flex flex-col gap-0.5">
            {c.dispatchedSizes.map((size) => (
              <span key={size.sizeId}>
                {size.sizeName}
                <Muted>
                  {' '}
                  · {size.bags} bags
                  {size.acres != null ? ` · ${size.acres} acres` : ''}
                </Muted>
              </span>
            ))}
          </div>
        ) : (
          <Text value={null} />
        ),
      ),
      col('contract', 'remarks', 'Remarks', (c) => <Text value={c.remarks} />, wrap),
    ],
  },
  {
    lane: 'requisition',
    title: 'Seed requisitions',
    columns: [
      col('requisition', 'date', 'Delivery date', ({ requisition }) =>
        date(requisition.deliveryDate),
      ),
      col('requisition', 'contract', 'Contract', ({ contract }) =>
        contract ? (
          <span>
            {formatReportDate(contract.contractDate)}
            <Muted> · {contract.variety.name}</Muted>
          </span>
        ) : (
          <Text value={null} />
        ),
      ),
      col(
        'requisition',
        'bags',
        'Bags',
        ({ requisition }) => <Num value={requisition.bags} />,
        right,
      ),
      col(
        'requisition',
        'acres',
        'Acres',
        ({ requisition }) => <Num value={requisition.acres} />,
        right,
      ),
      col('requisition', 'status', 'Status', ({ requisition }) => (
        <StatusBadge status={requisition.status} />
      )),
      col('requisition', 'approvedAt', 'Approved at', ({ requisition }) =>
        dateTime(requisition.approvedAt),
      ),
      col('requisition', 'rejectedAt', 'Rejected at', ({ requisition }) =>
        dateTime(requisition.rejectedAt),
      ),
      col(
        'requisition',
        'rejection',
        'Rejection remarks',
        ({ requisition }) => <Text value={requisition.rejectionRemarks} />,
        wrap,
      ),
    ],
  },
  {
    lane: 'dispatch',
    title: 'Seed dispatched',
    columns: [
      col('dispatch', 'date', 'Dispatch date', (d) => date(d.dispatchDate)),
      col('dispatch', 'status', 'Status', (d) => <StatusBadge status={d.status} />),
      col('dispatch', 'receive', 'Receive status', (d) => <StatusBadge status={d.receiveStatus} />),
      col('dispatch', 'receivedAt', 'Received at', (d) => dateTime(d.receivedAt)),
      col('dispatch', 'truck', 'Truck', (d) => <Text value={d.truckNumber} />),
      col('dispatch', 'to', 'To location', (d) => <Text value={d.toLocation} />),
      col('dispatch', 'total', 'Total bags', (d) => <Num value={d.totalBags} />, right),
    ],
  },
  {
    lane: 'dispatchLine',
    title: 'Dispatch size lines',
    columns: [
      col('dispatchLine', 'facility', 'Facility', ({ line }) => <Text value={line.facility} />),
      col('dispatchLine', 'size', 'Size', ({ line }) => <Text value={line.size} />),
      col('dispatchLine', 'generation', 'Generation', ({ line }) => (
        <Text value={line.generation} />
      )),
      col('dispatchLine', 'bags', 'Bags', ({ line }) => <Num value={line.bags} />, right),
    ],
  },
  {
    lane: 'summary',
    title: 'Farmer summary',
    columns: [
      col('summary', 'contracts', 'Contracts', (e) => <Num value={e.summary.contracts} />, right),
      col(
        'summary',
        'contractedBags',
        'Contracted bags',
        (e) => <Num value={e.summary.contractedBags} />,
        right,
      ),
      col(
        'summary',
        'contractedAcres',
        'Contracted acres',
        (e) => <Num value={e.summary.contractedAcres} />,
        right,
      ),
      col(
        'summary',
        'requisitionedBags',
        'Requisitioned bags',
        (e) => <Num value={e.summary.requisitionedBags} />,
        right,
      ),
      col(
        'summary',
        'requisitionedAcres',
        'Requisitioned acres',
        (e) => <Num value={e.summary.requisitionedAcres} />,
        right,
      ),
      col(
        'summary',
        'rejected',
        'Rejected requisitions',
        (e) => <Num value={e.summary.rejectedRequisitions} />,
        right,
      ),
      col(
        'summary',
        'dispatchedBags',
        'Dispatched bags',
        (e) => <Num value={e.summary.dispatchedBags} />,
        right,
      ),
      col(
        'summary',
        'dispatchedAcres',
        'Dispatched acres',
        (e) => <Num value={e.summary.dispatchedAcres} />,
        right,
      ),
      col(
        'summary',
        'remainingBags',
        'Remaining to dispatch bags',
        (e) => <Num value={e.summary.remainingBags} />,
        right,
      ),
      col(
        'summary',
        'remainingAcres',
        'Remaining to dispatch acres',
        (e) => <Num value={e.summary.remainingAcres} />,
        right,
      ),
      col(
        'summary',
        'remainingToRequestBags',
        'Remaining to request bags',
        (e) => <Num value={e.summary.remainingToRequestBags} />,
        right,
      ),
      col(
        'summary',
        'remainingToRequestAcres',
        'Remaining to request acres',
        (e) => <Num value={e.summary.remainingToRequestAcres} />,
        right,
      ),
      col('summary', 'fields', 'Fields', (e) => <Num value={e.summary.totalFields} />, right),
      col('summary', 'acres', 'Field acres', (e) => <Num value={e.summary.totalAcres} />, right),
      col(
        'summary',
        'planted',
        'Acres planted',
        (e) => <Num value={e.summary.totalAcresPlanted} />,
        right,
      ),
    ],
  },
  {
    lane: 'field',
    title: 'Field',
    columns: [
      col('field', 'name', 'Field', (f) => <span className="font-medium">{f.name}</span>),
      col('field', 'acres', 'Acres', (f) => <Num value={f.acres} />, right),
      col('field', 'officer', 'Assigned officer', (f) => <Text value={f.assignedOfficer.name} />),
    ],
  },
  {
    lane: 'plantation',
    title: 'Plantation',
    columns: [
      col('plantation', 'variety', 'Variety', ({ plantation }) => (
        <Text value={plantation.variety} />
      )),
      col('plantation', 'size', 'Size', ({ plantation }) => <Text value={plantation.size} />),
      col(
        'plantation',
        'bags',
        'Bags',
        ({ plantation }) => <Num value={plantation.bagCount} />,
        right,
      ),
      col(
        'plantation',
        'acres',
        'Acres planted',
        ({ plantation }) => <Num value={plantation.acresPlanted} />,
        right,
      ),
      col('plantation', 'start', 'Start', ({ plantation }) => date(plantation.startDate)),
      col('plantation', 'end', 'End', ({ plantation }) => date(plantation.endDate)),
      col(
        'plantation',
        'remarks',
        'Remarks',
        ({ plantation }) => <Text value={plantation.remarks} />,
        wrap,
      ),
    ],
  },
  {
    lane: 'task',
    title: 'Scheduled tasks',
    columns: [
      col('task', 'activity', 'Activity', ({ task }) => enumText(task.activityType)),
      col('task', 'status', 'Status', ({ task }) => <StatusBadge status={task.status} />),
      col('task', 'due', 'Due', ({ task }) => date(task.dueDate)),
      col('task', 'start', 'Start', ({ task }) => date(task.startDate)),
      col('task', 'end', 'End', ({ task }) => date(task.endDate)),
      col('task', 'completed', 'Completed at', ({ task }) => dateTime(task.completedAt)),
    ],
  },
  {
    lane: 'irrigation',
    title: 'Irrigation',
    columns: [
      col('irrigation', 'cycle', 'Cycle', (i) => <Num value={i.cycleNumber} />, right),
      col('irrigation', 'start', 'Start', (i) => date(i.startDate)),
      col('irrigation', 'end', 'End', (i) => date(i.endDate)),
      col('irrigation', 'remarks', 'Remarks', (i) => <Text value={i.remarks} />, wrap),
    ],
  },
  {
    lane: 'rouging',
    title: 'Rouging',
    columns: [
      col('rouging', 'start', 'Start', (r) => date(r.startDate)),
      col('rouging', 'end', 'End', (r) => date(r.endDate)),
      col(
        'rouging',
        'virus',
        'Virus plants removed',
        (r) => <Num value={r.virusInfectedPlantsRemoved} />,
        right,
      ),
      col(
        'rouging',
        'offVariety',
        'Off-variety removal',
        (r) => <Num value={r.offVarietyTypeRemoval} />,
        right,
      ),
      col('rouging', 'remarks', 'Remarks', (r) => <Text value={r.remarks} />, wrap),
    ],
  },
  {
    lane: 'dehaulming',
    title: 'Dehaulming',
    columns: [
      col('dehaulming', 'start', 'Start', (d) => date(d.startDate)),
      col('dehaulming', 'end', 'End', (d) => date(d.endDate)),
      col('dehaulming', 'remarks', 'Remarks', (d) => <Text value={d.remarks} />, wrap),
    ],
  },
  {
    lane: 'stripTest',
    title: 'Strip test',
    columns: [
      col('stripTest', 'group', 'Group', (s) => <Text value={s.groupName} />),
      col('stripTest', 'type', 'Type', (s) => enumText(s.type)),
      col('stripTest', 'start', 'Start', (s) => date(s.startDate)),
      col('stripTest', 'end', 'End', (s) => date(s.endDate)),
      col('stripTest', 'length', 'Strip length', (s) => <Num value={s.stripLength} />, right),
      col('stripTest', 'width', 'Strip width', (s) => <Num value={s.stripWidth} />, right),
      col('stripTest', 'plants', 'Plants', (s) => <Num value={s.numberOfPlants} />, right),
      col('stripTest', 'stems', 'Stems per plant', (s) => <Num value={s.stemsPerPlant} />, right),
      col('stripTest', 'remarks', 'Remarks', (s) => <Text value={s.remarks} />, wrap),
    ],
  },
  {
    lane: 'tuber',
    title: 'Strip test tubers',
    columns: [
      col('tuber', 'size', 'Tuber size', ({ tuber }) => <Text value={tuber.tuberSize} />),
      col('tuber', 'quantity', 'Quantity', ({ tuber }) => <Num value={tuber.quantity} />, right),
      col('tuber', 'weight', 'Weight (kg)', ({ tuber }) => <Num value={tuber.weightKg} />, right),
    ],
  },
  {
    lane: 'fieldVisit',
    title: 'Field visit',
    columns: [
      col('fieldVisit', 'start', 'Start', (v) => date(v.startDate)),
      col('fieldVisit', 'end', 'End', (v) => date(v.endDate)),
      col(
        'fieldVisit',
        'observations',
        'Observations',
        (v) => <Text value={v.observations} />,
        wrap,
      ),
      col('fieldVisit', 'by', 'Created by', (v) => <Text value={v.createdBy} />),
    ],
  },
];

export const LEAF_SPECS = new Map<string, LeafSpec>(
  REPORT_GROUPS.flatMap((group) => group.columns).map((spec) => [spec.id, spec]),
);

const columnHelper = createColumnHelper<MasterTableFeatures, CfFarmerEntry>();

function leafColumn(spec: LeafSpec) {
  if (spec.sortValue) {
    return columnHelper.accessor(spec.sortValue, {
      id: spec.id,
      header: spec.header,
      sortFn: spec.sortFn ?? 'text',
    });
  }

  return columnHelper.display({ id: spec.id, header: spec.header, enableSorting: false });
}

export const reportColumns: ColumnDef<MasterTableFeatures, CfFarmerEntry>[] = REPORT_GROUPS.map(
  (group) =>
    columnHelper.group({
      id: `group_${group.lane}`,
      header: group.title,
      enableSorting: false,
      columns: columnHelper.columns(group.columns.map(leafColumn)),
    }),
);
