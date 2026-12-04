import { MapIcon, MapPinOff, Package, Sprout, UserRound } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Button } from '@/components/ui/button';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useProfileStock } from '@/features/farmers/profile/api/use-farmer-stock';
import {
  FarmerLink,
  TabEmpty,
  TabError,
} from '@/features/farmers/profile/components/profile-primitives';
import {
  type FarmerStockSummary,
  pivotFarmerStock,
} from '@/features/farmers/profile/lib/pivot-farmer-stock';
import { formatAcres, formatBags } from '@/features/farmers/profile/lib/profile-stats';
import { type TabProps, useTabScope } from '@/features/farmers/profile/tabs/use-tab-scope';
import { formatFieldDate } from '@/features/field-operations/fields/lib/format-field';
import type { FieldMaster } from '@/features/field-operations/fields/types';
import { FieldPlotMap } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/components/field-plot-map';
import { ViewFieldMapDialog } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/components/view-field-map-dialog';
import { getFieldSurvey } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/lib/field-survey';
import type { FarmerField } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/types';
import { getApiErrorMessage } from '@/lib/api-client';
import { cn } from '@/lib/utils';

function toFarmerField(field: FieldMaster): FarmerField {
  return {
    id: field.id,
    farmerId: field.farmer.id,
    name: field.name,
    geoLocation: field.geoLocation,
    acres: field.acres,
    assignedOfficerId: field.assignedOfficer.id,
    createdAt: field.createdAt,
    updatedAt: field.updatedAt,
  };
}

function StockTable({ summary }: { summary: FarmerStockSummary }) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border md:block">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead>Variety</TableHead>
            {summary.sizes.map((size) => (
              <TableHead key={size.key} className="text-right">
                {size.name}
              </TableHead>
            ))}
            <TableHead className="text-right">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {summary.rows.map((row) => (
            <TableRow key={row.varietyId}>
              <TableCell className="font-medium">{row.varietyName}</TableCell>
              {summary.sizes.map((size) => {
                const bags = row.bagsBySizeKey[size.key] ?? 0;
                return (
                  <TableCell
                    key={size.key}
                    className={cn('text-right tabular-nums', bags === 0 && 'text-muted-foreground')}
                  >
                    {formatBags(bags)}
                  </TableCell>
                );
              })}
              <TableCell className="text-right font-medium text-primary tabular-nums">
                {formatBags(row.total)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Bag total</TableCell>
            {summary.sizes.map((size) => (
              <TableCell key={size.key} className="text-right tabular-nums">
                {formatBags(summary.columnTotals[size.key] ?? 0)}
              </TableCell>
            ))}
            <TableCell className="bg-primary/10 text-right font-medium text-primary tabular-nums">
              {formatBags(summary.grandTotal)}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}

function StockCards({ summary }: { summary: FarmerStockSummary }) {
  return (
    <ul className="flex flex-col gap-3 md:hidden">
      {summary.rows.map((row) => (
        <li key={row.varietyId} className="rounded-2xl border bg-card p-4">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-medium">{row.varietyName}</p>
            <p className="font-heading text-xl font-semibold text-primary tabular-nums">
              {formatBags(row.total)}
              <span className="ml-1 text-xs font-normal text-muted-foreground">bags</span>
            </p>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {summary.sizes.map((size) => {
              const bags = row.bagsBySizeKey[size.key] ?? 0;
              return (
                <li
                  key={size.key}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-xs tabular-nums',
                    bags === 0
                      ? 'border-dashed text-muted-foreground/70'
                      : 'bg-muted/50 font-medium',
                  )}
                >
                  {size.name} · {formatBags(bags)}
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ul>
  );
}

function SeedOnHand({ kind, id }: TabProps) {
  const { farmerIds, isScopePending } = useTabScope({ kind, id });
  const stock = useProfileStock(farmerIds);
  const summary = useMemo(() => pivotFarmerStock(stock.data), [stock.data]);

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle className="flex items-center gap-2.5 font-heading text-lg">
          <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Package className="size-4" aria-hidden />
          </span>
          Seed on hand
        </CardTitle>
        <CardDescription>Bags currently held, by variety and size.</CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {stock.isPending || isScopePending ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : stock.isError ? (
          <TabError message={getApiErrorMessage(stock.error, 'Failed to load seed stock.')} />
        ) : summary.rows.length === 0 ? (
          <TabEmpty
            icon={Package}
            title="No seed on hand"
            description="Nothing is currently held in stock."
          />
        ) : (
          <>
            <StockCards summary={summary} />
            <StockTable summary={summary} />
          </>
        )}
      </PageCardContent>
    </PageCard>
  );
}

const ACTIVITY_LABELS: { key: keyof FieldMaster; label: string }[] = [
  { key: 'plantations', label: 'Plantation' },
  { key: 'irrigations', label: 'Irrigation' },
  { key: 'rougings', label: 'Rouging' },
  { key: 'dehaulmings', label: 'Dehaulming' },
  { key: 'stripTestGroups', label: 'Strip test' },
  { key: 'fieldVisits', label: 'Visits' },
];

function FieldCard({
  field,
  showFarmer,
  onViewMap,
}: {
  field: FieldMaster;
  showFarmer: boolean;
  onViewMap: () => void;
}) {
  const survey = useMemo(
    () => (field.geoLocation ? getFieldSurvey(field.geoLocation) : null),
    [field.geoLocation],
  );
  const activities = ACTIVITY_LABELS.flatMap(({ key, label }) => {
    const items = field[key];
    return Array.isArray(items) && items.length > 0 ? [{ label, count: items.length }] : [];
  });
  const latestPlantation = field.plantations[0];

  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-3xl bg-card shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10">
      {survey ? (
        <div className="relative">
          <FieldPlotMap
            boundary={survey.boundary}
            label={`Plot preview of ${field.name}`}
            className="h-36 w-full rounded-none"
          />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="absolute right-3 bottom-3 z-[500] h-9 shadow-md sm:h-8"
            onClick={onViewMap}
          >
            <MapIcon data-icon="inline-start" />
            View map
          </Button>
        </div>
      ) : (
        <div className="flex h-36 flex-col items-center justify-center gap-1.5 bg-muted/60 text-muted-foreground">
          <MapPinOff className="size-5" aria-hidden />
          <span className="text-xs">No boundary mapped</span>
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 font-heading text-base leading-snug font-semibold tracking-tight">
            {field.name}
          </h3>
          <p className="shrink-0 text-right font-heading text-lg leading-none font-semibold tabular-nums">
            {formatAcres(field.acres)}
            <span className="ml-1 text-xs font-normal text-muted-foreground">acres</span>
          </p>
        </div>

        {showFarmer ? <FarmerLink id={field.farmer.id} name={field.farmer.name} /> : null}

        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <UserRound className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{field.assignedOfficer.name}</span>
        </p>

        {survey ? (
          <p className="text-xs text-muted-foreground">Surveyed {survey.formattedArea.primary}</p>
        ) : null}

        {latestPlantation ? (
          <p className="text-xs text-muted-foreground">
            Planted{' '}
            <span className="font-medium text-foreground">{latestPlantation.variety.name}</span>
            {formatFieldDate(latestPlantation.startDate)
              ? ` on ${formatFieldDate(latestPlantation.startDate)}`
              : ''}
          </p>
        ) : null}

        <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {activities.length === 0 ? (
            <span className="text-xs text-muted-foreground">No field activity recorded</span>
          ) : (
            activities.map((activity) => (
              <span
                key={activity.label}
                className="inline-flex h-6 items-center gap-1 rounded-full bg-muted px-2.5 text-xs"
              >
                {activity.label}
                <span className="font-semibold tabular-nums">{activity.count}</span>
              </span>
            ))
          )}
        </div>
      </div>
    </li>
  );
}

function FieldsPlanted(props: TabProps) {
  const { fields, fieldsQuery, isScopePending, showFarmer, stats } = useTabScope(props);
  const [viewing, setViewing] = useState<FieldMaster | null>(null);

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle className="flex items-center gap-2.5 font-heading text-lg">
          <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Sprout className="size-4" aria-hidden />
          </span>
          Fields planted
        </CardTitle>
        <CardDescription>
          {fieldsQuery.isSuccess && !isScopePending
            ? `${stats.fields.count} ${stats.fields.count === 1 ? 'field' : 'fields'} · ${formatAcres(stats.fields.acres)} acres`
            : 'Land parcels linked to this profile.'}
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {fieldsQuery.isPending || isScopePending ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Skeleton className="h-64 rounded-3xl" />
            <Skeleton className="hidden h-64 rounded-3xl sm:block" />
            <Skeleton className="hidden h-64 rounded-3xl xl:block" />
          </div>
        ) : fieldsQuery.isError ? (
          <TabError
            message={getApiErrorMessage(fieldsQuery.error, 'Failed to load fields.')}
            onRetry={() => void fieldsQuery.refetch()}
          />
        ) : fields.length === 0 ? (
          <TabEmpty
            icon={Sprout}
            title="No fields planted"
            description="Fields appear here once they are registered for this profile."
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {fields.map((field) => (
              <FieldCard
                key={field.id}
                field={field}
                showFarmer={showFarmer}
                onViewMap={() => setViewing(field)}
              />
            ))}
          </ul>
        )}
      </PageCardContent>
      <ViewFieldMapDialog
        field={viewing ? toFarmerField(viewing) : null}
        onOpenChange={(open) => {
          if (!open) setViewing(null);
        }}
      />
    </PageCard>
  );
}

export function SeedAndFieldsTab(props: TabProps) {
  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <SeedOnHand {...props} />
      <FieldsPlanted {...props} />
    </div>
  );
}
