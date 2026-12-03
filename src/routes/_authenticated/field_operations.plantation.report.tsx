import { createFileRoute } from '@tanstack/react-router';
import { ReportTabContent } from '@/features/field-operations/plantation/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/plantation/report')({
  component: PlantationReportPage,
});

function PlantationReportPage() {
  return <ReportTabContent />;
}
