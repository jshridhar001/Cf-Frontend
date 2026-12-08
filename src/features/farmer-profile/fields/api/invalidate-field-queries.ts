import type { QueryClient } from '@tanstack/react-query';
import { familyProfileKeys } from '@/features/family-profile/api/query-keys';
import { farmerProfileKeys } from '@/features/farmer-profile/api/query-keys';
import { farmerFieldKeys } from '@/features/farmer-profile/fields/api/query-keys';
import type { ApiFarmerProfile } from '@/features/farmer-profile/types';
import { fieldMasterKeys } from '@/features/field-operations/fields/api/query-keys';

export type InvalidateFieldQueriesScope = {
  farmerId?: string;
  familyId?: string | null;
};

/** Fields appear on the farmer/family profiles, the field master report and the field view. */
export function invalidateFieldQueries(
  queryClient: QueryClient,
  scope?: InvalidateFieldQueriesScope,
) {
  const farmerId = scope?.farmerId;
  const familyId =
    scope?.familyId ??
    (farmerId
      ? queryClient.getQueryData<ApiFarmerProfile>(farmerProfileKeys.detail(farmerId))?.familyId
      : undefined);

  const tasks: Array<Promise<unknown>> = [
    queryClient.invalidateQueries({ queryKey: farmerFieldKeys.all }),
    queryClient.invalidateQueries({ queryKey: fieldMasterKeys.list() }),
  ];

  if (farmerId) {
    tasks.push(queryClient.invalidateQueries({ queryKey: farmerProfileKeys.detail(farmerId) }));
  } else {
    tasks.push(queryClient.invalidateQueries({ queryKey: farmerProfileKeys.all }));
  }

  if (familyId) {
    tasks.push(queryClient.invalidateQueries({ queryKey: familyProfileKeys.detail(familyId) }));
  }

  return Promise.all(tasks);
}
