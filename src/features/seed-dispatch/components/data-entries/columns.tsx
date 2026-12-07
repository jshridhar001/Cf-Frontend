import { createColumnHelper } from '@tanstack/react-table';
import { BanIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { MasterTableFeatures } from '@/features/master/lib/master-table-features';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import { SeedDispatchStatusBadge } from '@/features/seed-dispatch/components/data-entries/dispatch-cells';
import type { SeedDispatch } from '@/features/seed-dispatch/types';

const columnHelper = createColumnHelper<MasterTableFeatures, SeedDispatch>();

export type SeedDispatchesTableMeta = {
  onNullify?: (dispatch: SeedDispatch) => void;
};

function emptyValue() {
  return <span className="text-muted-foreground">—</span>;
}

function textCell(value: string | null | undefined) {
  return value ? <span>{value}</span> : emptyValue();
}

function dateCell(value: string | null) {
  const formatted = formatContractDate(value);
  return formatted ? (
    <span className="text-sm text-muted-foreground">{formatted}</span>
  ) : (
    emptyValue()
  );
}

function dispatchSearchText(row: SeedDispatch) {
  return [
    row.truckNumber,
    ...row.dispatchRequisitions.map((stop) => stop.contract.farmer.name),
  ].join(' ');
}

export const STOP_COLUMN_IDS = new Set([
  'farmer',
  'stopStatus',
  'station',
  'contractBags',
  'contractAcres',
  'requestedBags',
  'requestedAcres',
  'dispatchedVariety',
]);

export const LINE_COLUMN_IDS = new Set([
  'dispatchedSize',
  'dispatchedGeneration',
  'dispatchedQuantity',
  'fromColdStorage',
]);

export const QUANTITY_COLUMN_IDS = new Set([
  'contractBags',
  'contractAcres',
  'requestedBags',
  'requestedAcres',
  'dispatchedQuantity',
]);

export function lotColumnAlign(columnId: string) {
  if (columnId === 'lots' || columnId === 'dispatched') return 'center';
  if (columnId === 'actions' || QUANTITY_COLUMN_IDS.has(columnId)) return 'right';
  return 'left';
}

export function createSeedDispatchColumns(options?: { withActions?: boolean }) {
  return columnHelper.columns([
    columnHelper.accessor((row) => row.dispatchDate ?? '', {
      id: 'dispatchDate',
      header: 'Dispatch date',
      sortFn: 'alphanumeric',
      cell: ({ row }) => dateCell(row.original.dispatchDate),
    }),
    columnHelper.accessor('toLocation', {
      header: 'To location',
      sortFn: 'text',
    }),
    columnHelper.accessor('status', {
      header: 'Status',
      sortFn: 'text',
      filterFn: 'includesString',
      cell: ({ row }) => <SeedDispatchStatusBadge status={row.original.status} />,
    }),
    columnHelper.accessor('truckNumber', {
      header: 'Truck number',
      sortFn: 'text',
      cell: ({ row }) => textCell(row.original.truckNumber),
    }),
    columnHelper.accessor((row) => row.driverMobile ?? '', {
      id: 'driverMobile',
      header: 'Driver mobile',
      sortFn: 'text',
      cell: ({ row }) => textCell(row.original.driverMobile),
    }),
    columnHelper.accessor((row) => row.manualGatePassNumber ?? '', {
      id: 'manualGatePassNumber',
      header: 'Gate pass',
      sortFn: 'text',
      cell: ({ row }) => textCell(row.original.manualGatePassNumber),
    }),
    columnHelper.accessor((row) => row.netWeight ?? '', {
      id: 'netWeight',
      header: 'Net weight',
      sortFn: 'alphanumeric',
      cell: ({ row }) =>
        row.original.netWeight ? (
          <span className="tabular-nums">{row.original.netWeight}</span>
        ) : (
          emptyValue()
        ),
    }),
    columnHelper.group({
      id: 'lots',
      header: 'Lots',
      enableSorting: false,
      columns: columnHelper.columns([
        columnHelper.accessor(dispatchSearchText, {
          id: 'farmer',
          header: 'Farmer',
          filterFn: 'includesString',
          enableSorting: false,
          cell: () => null,
        }),
        columnHelper.display({
          id: 'stopStatus',
          header: 'Status',
          enableSorting: false,
          cell: () => null,
        }),
        columnHelper.accessor(
          (row) =>
            row.dispatchRequisitions.map((stop) => stop.contract.farmer.station.name).join(' '),
          {
            id: 'station',
            header: 'Station',
            enableSorting: false,
            cell: () => null,
          },
        ),
        columnHelper.display({
          id: 'contractBags',
          header: 'Contract bags',
          enableSorting: false,
          cell: () => null,
        }),
        columnHelper.display({
          id: 'contractAcres',
          header: 'Contract acres qty',
          enableSorting: false,
          cell: () => null,
        }),
        columnHelper.display({
          id: 'requestedBags',
          header: 'Requested bags',
          enableSorting: false,
          cell: () => null,
        }),
        columnHelper.display({
          id: 'requestedAcres',
          header: 'Requested acres',
          enableSorting: false,
          cell: () => null,
        }),
        columnHelper.group({
          id: 'dispatched',
          header: 'Dispatched',
          enableSorting: false,
          columns: columnHelper.columns([
            columnHelper.display({
              id: 'dispatchedVariety',
              header: 'Variety dispatched',
              enableSorting: false,
              cell: () => null,
            }),
            columnHelper.display({
              id: 'dispatchedSize',
              header: 'Seed size',
              enableSorting: false,
              cell: () => null,
            }),
            columnHelper.display({
              id: 'dispatchedGeneration',
              header: 'Generation',
              enableSorting: false,
              cell: () => null,
            }),
            columnHelper.display({
              id: 'dispatchedQuantity',
              header: 'Quantity',
              enableSorting: false,
              cell: () => null,
            }),
            columnHelper.display({
              id: 'fromColdStorage',
              header: 'from_cold_storage',
              enableSorting: false,
              cell: () => null,
            }),
          ]),
        }),
      ]),
    }),
    columnHelper.accessor('createdAt', {
      header: 'system_entry_date',
      sortFn: 'alphanumeric',
      cell: ({ row }) => dateCell(row.original.createdAt),
    }),
    ...(options?.withActions
      ? [
          columnHelper.display({
            id: 'actions',
            header: () => <div className="text-right">Actions</div>,
            enableSorting: false,
            cell: ({ row, table }) => {
              const meta = table.options.meta as SeedDispatchesTableMeta | undefined;
              if (!meta?.onNullify || row.original.status === 'NULL') return null;

              return (
                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="size-8 min-h-11 min-w-11 text-destructive hover:bg-destructive/10 hover:text-destructive md:min-h-8 md:min-w-8"
                    aria-label={`Mark dispatch ${row.original.truckNumber} as null`}
                    onClick={() => meta.onNullify?.(row.original)}
                  >
                    <BanIcon />
                  </Button>
                </div>
              );
            },
          }),
        ]
      : []),
  ]);
}

export const columns = createSeedDispatchColumns();
