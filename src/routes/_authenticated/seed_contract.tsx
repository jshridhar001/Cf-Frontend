import { createFileRoute, redirect } from '@tanstack/react-router';
import { SeedContractPage } from '@/features/seed-contract/components/seed-contract-page';

export const Route = createFileRoute('/_authenticated/seed_contract')({
  beforeLoad: ({ location }) => {
    if (location.pathname === '/seed_contract' || location.pathname === '/seed_contract/') {
      throw redirect({ to: '/seed_contract/overview' });
    }
  },
  component: SeedContractPage,
});
