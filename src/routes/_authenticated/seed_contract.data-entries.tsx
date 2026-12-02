import { createFileRoute } from '@tanstack/react-router';
import { seedContractsQueryOptions } from '@/features/seed-contract/api/use-seed-contracts';
import { DataEntriesTabContent } from '@/features/seed-contract/components/data-entries/DataEntriesTabContent';

export const Route = createFileRoute('/_authenticated/seed_contract/data-entries')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(seedContractsQueryOptions());
  },
  component: SeedContractDataEntriesPage,
});

function SeedContractDataEntriesPage() {
  return <DataEntriesTabContent />;
}
