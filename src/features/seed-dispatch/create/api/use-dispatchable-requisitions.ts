import { useMemo } from 'react';
import { useSeedSizes } from '@/features/master/api/use-seed-sizes';
import { useSeedDispatches } from '@/features/seed-dispatch/api/use-seed-dispatches';
import { mapApprovedRequisitions } from '@/features/seed-dispatch/create/lib/map-dispatchable-requisition';
import { useSeedRequisitions } from '@/features/seed-requisition/api/use-seed-requisitions';

export function useDispatchableRequisitions() {
  const requisitionsQuery = useSeedRequisitions();
  const dispatchesQuery = useSeedDispatches();
  const sizesQuery = useSeedSizes();

  const data = useMemo(() => {
    if (!requisitionsQuery.data || !dispatchesQuery.data || !sizesQuery.data) return undefined;
    return mapApprovedRequisitions(requisitionsQuery.data, dispatchesQuery.data, sizesQuery.data);
  }, [dispatchesQuery.data, requisitionsQuery.data, sizesQuery.data]);

  return {
    data,
    isPending: requisitionsQuery.isPending || dispatchesQuery.isPending || sizesQuery.isPending,
    isError: requisitionsQuery.isError || dispatchesQuery.isError || sizesQuery.isError,
    error: requisitionsQuery.error ?? dispatchesQuery.error ?? sizesQuery.error,
  };
}
