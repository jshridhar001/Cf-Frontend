import type { QueryClient } from '@tanstack/react-query';
import { familyProfileKeys } from '@/features/family-profile/api/query-keys';
import { farmerProfileKeys } from '@/features/farmer-profile/api/query-keys';
import { farmerFieldKeys } from '@/features/farmer-profile/fields/api/query-keys';
import { fieldMasterKeys } from '@/features/field-operations/fields/api/query-keys';

/** Fields appear on the farmer/family profiles, the field master report and the field view. */
export function invalidateFieldQueries(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: farmerFieldKeys.all }),
    queryClient.invalidateQueries({ queryKey: farmerProfileKeys.all }),
    queryClient.invalidateQueries({ queryKey: familyProfileKeys.all }),
    queryClient.invalidateQueries({ queryKey: fieldMasterKeys.all }),
  ]);
}
