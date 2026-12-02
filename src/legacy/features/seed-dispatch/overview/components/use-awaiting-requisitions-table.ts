import {
  type OnChangeFn,
  type PaginationState,
  type SortingState,
  useTable,
} from '@tanstack/react-table';
import { useState } from 'react';
import { awaitingColumns } from '@/legacy/features/seed-dispatch/overview/components/awaiting-dispatch-columns';
import { features } from '@/legacy/features/seed-dispatch/overview/components/data-table-features';
import type { AwaitingDeliveryLot } from '@/legacy/features/seed-dispatch/overview/lib/awaiting-requisitions';

export function useAwaitingRequisitionsTable({
  data,
  pagination,
  onPaginationChange,
}: {
  data: AwaitingDeliveryLot[];
  pagination: PaginationState;
  onPaginationChange: OnChangeFn<PaginationState>;
}) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'approvedDeliveryDate', desc: true },
  ]);

  return useTable({
    features,
    data,
    columns: awaitingColumns,
    getRowId: (row) => row.id,
    autoResetPageIndex: false,
    onPaginationChange,
    onSortingChange: setSorting,
    state: {
      pagination,
      sorting,
    },
  });
}

export type AwaitingRequisitionsTable = ReturnType<typeof useAwaitingRequisitionsTable>;
