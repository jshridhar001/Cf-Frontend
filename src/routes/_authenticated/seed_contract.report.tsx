import { createFileRoute } from '@tanstack/react-router';
import { ReportTabContent } from '@/features/seed-contract/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/seed_contract/report')({
  component: SeedContractReportPage,
});

function SeedContractReportPage() {
  return <ReportTabContent />;
}
