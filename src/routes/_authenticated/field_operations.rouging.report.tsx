import { createFileRoute } from '@tanstack/react-router';
import { rougingsQueryOptions } from '@/features/field-operations/rouging/api/use-rougings';
import { ReportTabContent } from '@/features/field-operations/rouging/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/rouging/report')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(rougingsQueryOptions());
  },
  component: RougingReportPage,
});

function RougingReportPage() {
  return <ReportTabContent />;
}
