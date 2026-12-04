import { createFileRoute } from '@tanstack/react-router';
import { masterReportQueryOptions } from '@/features/cf-report/api/use-master-report';
import { OverviewTabContent } from '@/features/cf-report/components/overview/OverviewTabContent';

export const Route = createFileRoute('/_authenticated/cf_report/overview')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(masterReportQueryOptions());
  },
  component: CfReportOverviewPage,
});

function CfReportOverviewPage() {
  return <OverviewTabContent />;
}
