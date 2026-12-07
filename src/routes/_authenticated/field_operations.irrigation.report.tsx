import { createFileRoute } from '@tanstack/react-router';
import { irrigationsQueryOptions } from '@/features/field-operations/irrigation/api/use-irrigations';
import { ReportTabContent } from '@/features/field-operations/irrigation/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/irrigation/report')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(irrigationsQueryOptions());
  },
  component: IrrigationReportPage,
});

function IrrigationReportPage() {
  return <ReportTabContent />;
}
