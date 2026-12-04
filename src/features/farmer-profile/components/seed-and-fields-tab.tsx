import { Link } from '@tanstack/react-router';
import { Map as MapIcon, Pencil, Plus, Sprout, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { Button } from '@/components/ui/button';
import { CardAction, CardDescription, CardTitle } from '@/components/ui/card';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { SAMPLE_FIELDS, SAMPLE_STOCK } from '@/features/farmer-profile/data/sample-profile';
import { FarmerStockSummaryTable } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/components/farmer-stock-summary-table';
import { FieldPlotMap } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/components/field-plot-map';
import { ViewFieldMapDialog } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/components/view-field-map-dialog';
import { getFieldSurvey } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/lib/field-survey';
import type { FarmerStockSummary } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/lib/pivot-farmer-stock';
import type { FarmerField } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/types';

export function SeedAndFieldsTab({
  stock = SAMPLE_STOCK,
  fields = SAMPLE_FIELDS,
  parcelsLabel = 'this farmer',
}: {
  stock?: FarmerStockSummary;
  fields?: FarmerField[];
  parcelsLabel?: string;
}) {
  const [viewingField, setViewingField] = useState<FarmerField | null>(null);

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <PageCard>
        <PageCardHeader>
          <CardTitle>Seed & fields</CardTitle>
          <CardDescription className="hidden sm:block">
            Bags on hand by variety and size.
          </CardDescription>
        </PageCardHeader>
        <PageCardContent>
          <FarmerStockSummaryTable summary={stock} />
        </PageCardContent>
      </PageCard>
      <FieldsPlantedCard
        fields={fields}
        parcelsLabel={parcelsLabel}
        viewingField={viewingField}
        onView={setViewingField}
      />
    </div>
  );
}

function FieldsPlantedCard({
  fields,
  parcelsLabel,
  viewingField,
  onView,
}: {
  fields: FarmerField[];
  parcelsLabel: string;
  viewingField: FarmerField | null;
  onView: (field: FarmerField | null) => void;
}) {
  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Sprout className="size-4" />
          </span>
          Fields Planted
        </CardTitle>
        <CardDescription className="hidden sm:block">
          Land parcels associated with {parcelsLabel}
        </CardDescription>
        <CardAction>
          <Button type="button" className="hidden md:inline-flex">
            <Plus data-icon="inline-start" />
            Add field
          </Button>
          <Button
            type="button"
            size="icon"
            className="min-h-11 min-w-11 md:hidden"
            aria-label="Add field"
          >
            <Plus />
          </Button>
        </CardAction>
      </PageCardHeader>
      <PageCardContent>
        <div className="hidden overflow-hidden rounded-md border md:block">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="w-36">Plot</TableHead>
                <TableHead>Field</TableHead>
                <TableHead>Survey area</TableHead>
                <TableHead className="w-28">Map</TableHead>
                <TableHead className="w-24">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fields.map((field) => (
                <FieldRow key={field.id} field={field} onView={() => onView(field)} />
              ))}
            </TableBody>
          </Table>
        </div>
        <ItemGroup className="md:hidden">
          {fields.map((field) => (
            <FieldListItem key={field.id} field={field} onView={() => onView(field)} />
          ))}
        </ItemGroup>
      </PageCardContent>
      <ViewFieldMapDialog
        field={viewingField}
        onOpenChange={(open) => {
          if (!open) onView(null);
        }}
      />
    </PageCard>
  );
}

function FieldRow({ field, onView }: { field: FarmerField; onView: () => void }) {
  const survey = useMemo(
    () => (field.geoLocation ? getFieldSurvey(field.geoLocation) : null),
    [field.geoLocation],
  );

  return (
    <TableRow>
      <TableCell>
        {survey ? (
          <FieldPlotMap boundary={survey.boundary} label={`Plot preview of ${field.name}`} />
        ) : (
          <EmptyValue />
        )}
      </TableCell>
      <TableCell>
        <Link
          to="/farmers/$id/fields/$fieldId"
          params={{ id: field.farmerId, fieldId: field.id }}
          className="font-medium text-primary"
        >
          {field.name}
        </Link>
      </TableCell>
      <TableCell>{survey ? survey.formattedArea.primary : <EmptyValue />}</TableCell>
      <TableCell>{survey ? <ViewMapButton onClick={onView} /> : <EmptyValue />}</TableCell>
      <TableCell>
        <FieldRowActions />
      </TableCell>
    </TableRow>
  );
}

function FieldListItem({ field, onView }: { field: FarmerField; onView: () => void }) {
  const survey = useMemo(
    () => (field.geoLocation ? getFieldSurvey(field.geoLocation) : null),
    [field.geoLocation],
  );

  return (
    <Item variant="outline" size="sm" className="items-start">
      {survey ? (
        <ItemMedia className="translate-y-0 self-start">
          <FieldPlotMap boundary={survey.boundary} label={`Plot preview of ${field.name}`} />
        </ItemMedia>
      ) : null}
      <ItemContent className="min-w-0">
        <ItemTitle>
          <Link
            to="/farmers/$id/fields/$fieldId"
            params={{ id: field.farmerId, fieldId: field.id }}
            className="font-medium text-primary"
          >
            {field.name}
          </Link>
        </ItemTitle>
        <ItemDescription>
          {survey ? survey.formattedArea.primary : 'No survey area'}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        {survey ? <ViewMapButton className="min-h-11" onClick={onView} /> : null}
        <FieldRowActions className="min-h-11 min-w-11" />
      </ItemActions>
    </Item>
  );
}

function FieldRowActions({ className }: { className?: string }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={className}
        aria-label="Edit field"
      >
        <Pencil />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={className}
        aria-label="Delete field"
      >
        <Trash2 />
      </Button>
    </div>
  );
}

function ViewMapButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <Button type="button" variant="ghost" size="sm" className={className} onClick={onClick}>
      <MapIcon />
      View
    </Button>
  );
}

function EmptyValue() {
  return <span className="text-muted-foreground">—</span>;
}
