import { useMemo } from 'react';
import { DataTableSkeleton } from '@/components/data-table-skeleton';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import { useStripTestGroups } from '@/features/field-operations/strip-test/api/use-strip-test-groups';
import { FieldOverviewTable } from '@/features/field-operations/strip-test/components/overview/field-overview-table';
import {
  fieldStripTestOverviewRows,
  totalFieldStripTestOverview,
} from '@/features/field-operations/strip-test/lib/field-strip-test-overview';
import type { StripTestType } from '@/features/field-operations/strip-test/types';
import { getApiErrorMessage } from '@/lib/api-client';

function PreDehaulmingOverview({ description }: { description: string }) {
  const { data: groups, isPending, isError, error } = useStripTestGroups();
  const rows = useMemo(() => (groups ? fieldStripTestOverviewRows(groups) : undefined), [groups]);
  const total = useMemo(() => (groups ? totalFieldStripTestOverview(groups) : undefined), [groups]);
  const fieldLabel = rows?.length === 1 ? 'field' : 'fields';

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Overview</CardTitle>
        <CardDescription className="hidden sm:block">{description}</CardDescription>
        {rows !== undefined ? (
          <CardAction>
            <Badge variant="secondary" className="tabular-nums">
              {rows.length} {fieldLabel}
            </Badge>
          </CardAction>
        ) : null}
      </PageCardHeader>
      <PageCardContent>
        {isPending && rows === undefined ? <DataTableSkeleton /> : null}

        {isError && rows === undefined ? (
          <p className="text-sm text-destructive">{getApiErrorMessage(error)}</p>
        ) : null}

        {rows !== undefined && total !== undefined ? (
          <FieldOverviewTable rows={rows} total={total} />
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}

export function OverviewTabContent({
  description,
  type,
}: {
  description: string;
  type?: StripTestType;
}) {
  if (type === 'PRE_DEHAULMING') {
    return <PreDehaulmingOverview description={description} />;
  }

  return <p className="text-sm text-muted-foreground">{description}</p>;
}
