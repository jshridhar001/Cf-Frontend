import { useQuery } from '@tanstack/react-query';
import { plantationKeys } from '@/features/field-view/api/query-keys';
import type { PlantationsResponse } from '@/features/field-view/types/plantation';
import apiClient from '@/lib/api-client';

export function useFieldPlantations(fieldId: string) {
  return useQuery({
    queryKey: plantationKeys.list(fieldId),
    queryFn: async () => {
      const { data } = await apiClient.get<PlantationsResponse>('/v1/field-operations/plantations', {
        params: { fieldId },
      });
      return data.data;
    },
    enabled: Boolean(fieldId),
    retry: false,
  });
}
