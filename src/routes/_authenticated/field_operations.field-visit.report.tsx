import { createFileRoute } from '@tanstack/react-router';
import { fieldVisitsQueryOptions } from '@/features/field-operations/field-visit/api/use-field-visits';
import { ReportTabContent } from '@/features/field-operations/field-visit/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/field-visit/report')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(fieldVisitsQueryOptions());
  },
  component: FieldVisitReportPage,
});

function FieldVisitReportPage() {
  return <ReportTabContent />;
}
