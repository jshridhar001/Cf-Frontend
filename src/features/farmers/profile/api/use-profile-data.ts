import { useMemo } from 'react';
import {
  computeProfileStats,
  filterContractsByFarmers,
  filterFieldsByFarmers,
  type ScopedDispatch,
  scopeDispatchesToFarmers,
} from '@/features/farmers/profile/lib/profile-stats';
import { useFieldMaster } from '@/features/field-operations/fields/api/use-field-master';
import { useSeedContracts } from '@/features/seed-contract/api/use-seed-contracts';
import { useSeedDispatches } from '@/features/seed-dispatch/api/use-seed-dispatches';

/**
 * Contracts, dispatches and fields for a set of farmers. The backend only exposes
 * global lists, so these are filtered on the client from the shared query cache.
 */
export function useProfileData(farmerIds: readonly string[]) {
  const contractsQuery = useSeedContracts();
  const dispatchesQuery = useSeedDispatches();
  const fieldsQuery = useFieldMaster();
  const key = farmerIds.join('|');
  const ids = useMemo(() => (key ? key.split('|') : []), [key]);

  const contracts = useMemo(
    () => filterContractsByFarmers(contractsQuery.data ?? [], ids),
    [contractsQuery.data, ids],
  );
  const dispatches = useMemo<ScopedDispatch[]>(
    () => scopeDispatchesToFarmers(dispatchesQuery.data ?? [], ids),
    [dispatchesQuery.data, ids],
  );
  const fields = useMemo(
    () => filterFieldsByFarmers(fieldsQuery.data ?? [], ids),
    [fieldsQuery.data, ids],
  );
  const stats = useMemo(
    () => computeProfileStats({ contracts, dispatches, fields }),
    [contracts, dispatches, fields],
  );

  return {
    contracts,
    dispatches,
    fields,
    stats,
    contractsQuery,
    dispatchesQuery,
    fieldsQuery,
    isPending: contractsQuery.isPending || dispatchesQuery.isPending || fieldsQuery.isPending,
  };
}
