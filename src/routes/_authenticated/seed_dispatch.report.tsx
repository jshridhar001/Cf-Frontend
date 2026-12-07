import { createFileRoute } from '@tanstack/react-router';
import { seedDispatchesQueryOptions } from '@/features/seed-dispatch/api/use-seed-dispatches';
import { ReportTabContent } from '@/features/seed-dispatch/components/report/ReportTabContent';

export const Route = createFileRoute('/_authenticated/seed_dispatch/report')({
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(seedDispatchesQueryOptions());
  },
  component: SeedDispatchReportPage,
});

function SeedDispatchReportPage() {
  return <ReportTabContent />;
}
