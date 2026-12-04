import { createFileRoute } from '@tanstack/react-router';
import { masterReportQueryOptions } from '@/features/cf-report/api/use-master-report';
import { ReportTabContent } from '@/features/cf-report/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/cf_report/report')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(masterReportQueryOptions());
  },
  component: CfReportReportPage,
});

function CfReportReportPage() {
  return <ReportTabContent />;
}
