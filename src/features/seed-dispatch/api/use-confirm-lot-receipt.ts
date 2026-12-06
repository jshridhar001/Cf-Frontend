import { useMutation, useQueryClient } from '@tanstack/react-query';
import { farmerProfileKeys } from '@/features/farmer-profile/api/query-keys';
import { seedDispatchKeys } from '@/features/seed-dispatch/api/query-keys';
import { stockTransferKeys } from '@/legacy/features/transfer-stock/overview/api/query-keys';
import apiClient from '@/lib/api-client';

type ConfirmLotReceiptResponse = {
  success: boolean;
  data: {
    farmerId?: string;
    alreadyReceived?: boolean;
  };
};

export type ConfirmLotReceiptVariables = {
  lotId: string;
  otp: string;
  farmerId: string;
};

export function useConfirmLotReceipt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['seed-dispatch', 'confirm-lot'],
    mutationFn: async ({ lotId, otp }: ConfirmLotReceiptVariables) => {
      const { data } = await apiClient.post<ConfirmLotReceiptResponse>(
        `/v1/seed-dispatches/${lotId}/confirm`,
        { otp },
      );
      return data.data;
    },
    retry: false,
    meta: { suppressGlobalError: true },
    onSuccess: async (result, variables) => {
      const farmerId = result.farmerId ?? variables.farmerId;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: farmerProfileKeys.detail(farmerId) }),
        queryClient.invalidateQueries({ queryKey: seedDispatchKeys.list() }),
        queryClient.invalidateQueries({ queryKey: seedDispatchKeys.dispatchable() }),
        queryClient.invalidateQueries({ queryKey: stockTransferKeys.farmerStock(farmerId) }),
      ]);
    },
  });
}
