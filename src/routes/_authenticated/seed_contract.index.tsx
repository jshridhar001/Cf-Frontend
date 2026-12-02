import { createFileRoute } from '@tanstack/react-router';
import { SeedContractPage } from '@/features/seed-contract/components/seed-contract-page';

export const Route = createFileRoute('/_authenticated/seed_contract/')({
  component: SeedContractPage,
});
