import { createFileRoute } from '@tanstack/react-router';
import { dehaulmingsQueryOptions } from '@/features/field-operations/dehaulming/api/use-dehaulmings';
import { ReportTabContent } from '@/features/field-operations/dehaulming/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/dehaulming/report')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(dehaulmingsQueryOptions());
  },
  component: DehaulmingReportPage,
});

function DehaulmingReportPage() {
  return <ReportTabContent />;
}
