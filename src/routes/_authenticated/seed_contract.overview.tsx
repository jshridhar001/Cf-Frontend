import { createFileRoute } from '@tanstack/react-router';
import { OverviewTabContent } from '@/features/seed-contract/components/overview/OverviewTabContent';

export const Route = createFileRoute('/_authenticated/seed_contract/overview')({
  component: SeedContractOverviewPage,
});

function SeedContractOverviewPage() {
  return <OverviewTabContent />;
}
