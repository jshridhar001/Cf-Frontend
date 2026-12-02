import { createFileRoute } from '@tanstack/react-router';
import { SeedContractSectionPage } from '@/features/seed-contract/components/seed-contract-section-page';
import { seedContractSection } from '@/features/seed-contract/lib/sections';

const section = seedContractSection('reports');

export const Route = createFileRoute('/_authenticated/seed_contract/reports')({
  component: SeedContractReportsPage,
});

function SeedContractReportsPage() {
  return <SeedContractSectionPage title={section.title} description={section.description} />;
}
