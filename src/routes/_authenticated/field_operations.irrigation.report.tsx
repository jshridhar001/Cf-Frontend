import { createFileRoute } from '@tanstack/react-router';
import { ReportTabContent } from '@/features/field-operations/irrigation/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/irrigation/report')({
  component: IrrigationReportPage,
});

function IrrigationReportPage() {
  return <ReportTabContent />;
}
