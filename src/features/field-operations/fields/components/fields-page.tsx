import { RefreshCwIcon } from 'lucide-react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Button } from '@/components/ui/button';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { useFieldMaster } from '@/features/field-operations/fields/api/use-field-master';
import { FieldsTable } from '@/features/field-operations/fields/components/fields-table';
import { getApiErrorMessage } from '@/lib/api-client';

export function FieldsPage() {
  const { data, isPending, isError, error, isFetching, refetch } = useFieldMaster();

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-6">
      <h1 className="scroll-m-20 text-2xl font-semibold tracking-tight sm:text-3xl">
        Fields Registered
      </h1>

      <PageCard className="min-w-0">
        <PageCardHeader>
          <CardTitle>Fields</CardTitle>
          <CardDescription className="hidden sm:block">
            Every field, newest first, with its farmer, assigned officer, and activity records.
          </CardDescription>
        </PageCardHeader>
        <PageCardContent className="flex flex-col gap-4 sm:gap-6">
          {isPending && data === undefined ? <DataTableSkeleton /> : null}

          {isError && data === undefined ? (
            <div className="flex flex-col items-start gap-3">
              <p role="alert" className="text-sm text-destructive">
                {getApiErrorMessage(error)}
              </p>
              <Button
                type="button"
                variant="outline"
                className="min-h-11 sm:min-h-0"
                onClick={() => void refetch()}
              >
                <RefreshCwIcon data-icon="inline-start" />
                Retry
              </Button>
            </div>
          ) : null}

          {data !== undefined ? (
            <div
              className={isFetching ? 'opacity-60 transition-opacity' : 'transition-opacity'}
              aria-busy={isFetching}
            >
              {data.length === 0 ? (
                <p className="text-sm text-muted-foreground">No fields yet.</p>
              ) : (
                <FieldsTable fields={data} />
              )}
            </div>
          ) : null}
        </PageCardContent>
      </PageCard>
    </div>
  );
}
