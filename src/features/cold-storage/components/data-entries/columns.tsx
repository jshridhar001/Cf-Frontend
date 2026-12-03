import { createColumnHelper } from '@tanstack/react-table';
import { formatGatePassDate } from '@/features/cold-storage/lib/format-cold-storage';
import type { ColdStorageGatePass } from '@/features/cold-storage/types';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';
import { GatePassStatusBadge } from './gate-pass-cells';

const columnHelper = createColumnHelper<MasterTableFeatures, ColdStorageGatePass>();

export const columns = columnHelper.columns([
  columnHelper.accessor('gatePassDate', {
    header: 'Gate pass date',
    sortFn: 'alphanumeric',
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatGatePassDate(row.original.gatePassDate)}
      </span>
    ),
  }),
  columnHelper.accessor((row) => row.facility.name, {
    id: 'facility',
    header: 'Cold storage',
    filterFn: 'includesString',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.variety.name, {
    id: 'variety',
    header: 'Variety',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.generation.name, {
    id: 'generation',
    header: 'Generation',
    sortFn: 'text',
  }),
  columnHelper.accessor((row) => row.size.name, {
    id: 'size',
    header: 'Size',
    sortFn: 'text',
  }),
  columnHelper.accessor('quantity', {
    header: 'Quantity',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <span className="tabular-nums">{row.original.quantity}</span>,
  }),
  columnHelper.accessor((row) => row.status ?? 'NULL', {
    id: 'status',
    header: 'Status',
    sortFn: 'text',
    filterFn: 'includesString',
    cell: ({ row }) => <GatePassStatusBadge status={row.original.status} />,
  }),
]);
