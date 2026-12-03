import { createFileRoute } from '@tanstack/react-router';
import { ReportTabContent } from '@/features/seed-requisition/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/seed_requisition/report')({
  component: SeedRequisitionReportPage,
});

function SeedRequisitionReportPage() {
  return <ReportTabContent />;
}
