import { useIsMutating } from '@tanstack/react-query';
import { MasterFormDrawer } from '@/features/master/components/master-form-drawer';
import { SeedContractForm } from '@/features/seed-contract/components/data-entries/seed-contract-form';
import type { SeedContract } from '@/features/seed-contract/types';

interface SeedContractDrawerProps {
  contract: SeedContract | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SeedContractDrawer({ contract, open, onOpenChange }: SeedContractDrawerProps) {
  const isEdit = contract !== null;
  const isCreating = useIsMutating({ mutationKey: ['seed-contract', 'create'] }) > 0;
  const isUpdating = useIsMutating({ mutationKey: ['seed-contract', 'update'] }) > 0;
  const isMutating = isCreating || isUpdating;

  return (
    <MasterFormDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? 'Edit seed contract' : 'Add seed contract'}
      description={
        isEdit
          ? 'Update a seed contract. Provide either bags or acres, not both.'
          : 'Create a seed contract. Provide either bags or acres, not both.'
      }
      isMutating={isMutating}
    >
      <SeedContractForm
        key={isEdit ? (contract?.id ?? 'edit') : 'create'}
        contract={contract}
        onSuccess={() => onOpenChange(false)}
        onCancel={() => onOpenChange(false)}
      />
    </MasterFormDrawer>
  );
}
