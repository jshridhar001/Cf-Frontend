import { createFileRoute } from '@tanstack/react-router';
import { ReportTabContent } from '@/features/cold-storage/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/cold_storage/report')({
  component: ColdStorageReportPage,
});

function ColdStorageReportPage() {
  return <ReportTabContent />;
}
