import { createFileRoute } from '@tanstack/react-router';
import { plantationsQueryOptions } from '@/features/field-operations/plantation/api/use-plantations';
import { ReportTabContent } from '@/features/field-operations/plantation/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/field_operations/plantation/report')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(plantationsQueryOptions());
  },
  component: PlantationReportPage,
});

function PlantationReportPage() {
  return <ReportTabContent />;
}
