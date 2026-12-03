import { createFileRoute } from '@tanstack/react-router';
import { ReportTabContent } from '@/features/seed-dispatch/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/seed_dispatch/report')({
  component: SeedDispatchReportPage,
});

function SeedDispatchReportPage() {
  return <ReportTabContent />;
}
