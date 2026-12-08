import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Skeleton } from '@/components/ui/skeleton';

export function DashboardSkeleton() {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-40 sm:h-9 sm:w-48" />
        <Skeleton className="hidden h-4 w-72 sm:block" />
      </div>

      <PageCard>
        <PageCardHeader>
          <Skeleton className="h-5 w-40" />
        </PageCardHeader>
        <PageCardContent>
          <div className="overflow-hidden rounded-md border">
            <div className="flex items-center gap-4 border-b bg-muted/40 px-4 py-3">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="ml-auto h-3 w-14" />
            </div>
            {Array.from({ length: 7 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-4 border-b px-4 py-3 last:border-b-0"
              >
                <Skeleton className="h-4 w-32" />
                <Skeleton className="ml-auto h-4 w-24" />
              </div>
            ))}
          </div>
        </PageCardContent>
      </PageCard>

      <Skeleton className="h-11 w-full rounded-xl" />

      <div className="overflow-hidden rounded-2xl border">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex flex-col gap-2 border-b p-4 last:border-b-0">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        ))}
      </div>
    </div>
  );
}
