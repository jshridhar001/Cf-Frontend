import { SearchX } from 'lucide-react';
import { PageCard, PageCardContent } from '@/components/page-card';
import { Skeleton } from '@/components/ui/skeleton';
import { BackLink } from '@/features/farmers/profile/components/profile-layout';
import { TabError } from '@/features/farmers/profile/components/profile-primitives';
import { getApiErrorMessage } from '@/lib/api-client';

export function ProfileSkeleton() {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6" aria-busy>
      <Skeleton className="h-9 w-40 rounded-xl" />
      <Skeleton className="h-60 w-full rounded-4xl sm:h-52" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Skeleton className="h-36 rounded-3xl" />
        <Skeleton className="h-36 rounded-3xl" />
        <Skeleton className="h-36 rounded-3xl" />
        <Skeleton className="h-36 rounded-3xl" />
      </div>
      <Skeleton className="h-12 w-full rounded-xl" />
      <Skeleton className="h-48 w-full rounded-3xl" />
    </div>
  );
}

export function ProfileNotFound({
  subject,
  error,
  onRetry,
}: {
  subject: 'farmer' | 'family';
  error?: unknown;
  onRetry?: () => void;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <BackLink to="/master/farmers" label="Back to farmers" />
      {error ? (
        <TabError
          message={getApiErrorMessage(error, `Failed to load this ${subject}.`)}
          onRetry={onRetry}
        />
      ) : (
        <PageCard>
          <PageCardContent className="flex flex-col items-center gap-3 py-8 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <SearchX className="size-5" aria-hidden />
            </span>
            <div>
              <p className="font-heading text-lg font-medium">This {subject} could not be found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                It may have been removed, or the link is no longer valid.
              </p>
            </div>
          </PageCardContent>
        </PageCard>
      )}
    </div>
  );
}
