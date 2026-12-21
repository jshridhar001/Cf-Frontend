import { Link } from '@tanstack/react-router';
import { Map as MapIcon, Pencil, Plus, Sprout, Trash2, UserCog } from 'lucide-react';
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
import { FarmerStockSummaryTable } from '@/features/farmer-profile/components/farmer-stock-summary-table';
import { AddFieldSheet } from '@/features/farmer-profile/fields/components/add-field-sheet';
import {
  AssignOfficerDialog,
  type AssignOfficerTarget,
} from '@/features/farmer-profile/fields/components/assign-officer-dialog';
import { DeleteFieldDialog } from '@/features/farmer-profile/fields/components/delete-field-dialog';
import { EditFieldSheet } from '@/features/farmer-profile/fields/components/edit-field-sheet';
import { FieldPlotMap } from '@/features/farmer-profile/fields/components/field-plot-map';
import { useIsHeadOffice } from '@/features/farmer-profile/fields/components/officer-combobox';
import { ViewFieldMapDialog } from '@/features/farmer-profile/fields/components/view-field-map-dialog';
import { getFieldSurvey } from '@/features/farmer-profile/fields/lib/field-survey';
import type { FarmerField } from '@/features/farmer-profile/fields/types';
import type { FarmerStockSummary } from '@/features/farmer-profile/lib/pivot-farmer-stock';

export function SeedAndFieldsTab({
  stock,
  fields,
  farmerId,
  farmerName,
  parcelsLabel = 'this farmer',
}: {
  stock: FarmerStockSummary;
  fields: FarmerField[];
  /** Required to add fields; omit on views that span several farmers (e.g. a family). */
  farmerId?: string;
  farmerName?: string;
  parcelsLabel?: string;
}) {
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
        farmerId={farmerId}
        farmerName={farmerName}
        parcelsLabel={parcelsLabel}
      />
    </div>
  );
}

function FieldsPlantedCard({
  fields,
  farmerId,
  farmerName,
  parcelsLabel,
}: {
  fields: FarmerField[];
  farmerId?: string;
  farmerName?: string;
  parcelsLabel: string;
}) {
  const isHeadOffice = useIsHeadOffice();
  const [addOpen, setAddOpen] = useState(false);
  const [viewingField, setViewingField] = useState<FarmerField | null>(null);
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [deletingField, setDeletingField] = useState<FarmerField | null>(null);
  const [assignTarget, setAssignTarget] = useState<AssignOfficerTarget | null>(null);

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
        {farmerId ? (
          <CardAction className="flex gap-2">
            {isHeadOffice && fields.length > 0 ? (
              <Button
                type="button"
                variant="outline"
                className="min-h-11 md:min-h-0"
                onClick={() => setAssignTarget({ id: farmerId, name: farmerName ?? 'this farmer' })}
              >
                <UserCog data-icon="inline-start" />
                <span className="hidden md:inline">Assign field officer</span>
                <span className="md:hidden">Officer</span>
              </Button>
            ) : null}
            <Button
              type="button"
              className="hidden md:inline-flex"
              onClick={() => setAddOpen(true)}
            >
              <Plus data-icon="inline-start" />
              Add field
            </Button>
            <Button
              type="button"
              size="icon"
              className="min-h-11 min-w-11 md:hidden"
              aria-label="Add field"
              onClick={() => setAddOpen(true)}
            >
              <Plus />
            </Button>
          </CardAction>
        ) : null}
      </PageCardHeader>
      <PageCardContent>
        {fields.length === 0 ? (
          <p className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
            No fields planted for {parcelsLabel}.
          </p>
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-md border md:block">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead className="w-36">Plot</TableHead>
                    <TableHead>Field</TableHead>
                    <TableHead>Survey area</TableHead>
                    <TableHead>Field officer</TableHead>
                    <TableHead className="w-28">Map</TableHead>
                    <TableHead className="w-24">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fields.map((field) => (
                    <FieldRow
                      key={field.id}
                      field={field}
                      onView={() => setViewingField(field)}
                      onEdit={() => setEditingFieldId(field.id)}
                      onDelete={() => setDeletingField(field)}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
            <ItemGroup className="md:hidden">
              {fields.map((field) => (
                <FieldListItem
                  key={field.id}
                  field={field}
                  onView={() => setViewingField(field)}
                  onEdit={() => setEditingFieldId(field.id)}
                  onDelete={() => setDeletingField(field)}
                />
              ))}
            </ItemGroup>
          </>
        )}
      </PageCardContent>
      {farmerId ? (
        <AddFieldSheet farmerId={farmerId} open={addOpen} onOpenChange={setAddOpen} />
      ) : null}
      <EditFieldSheet
        fieldId={editingFieldId}
        open={editingFieldId !== null}
        onOpenChange={(open) => {
          if (!open) setEditingFieldId(null);
        }}
      />
      <DeleteFieldDialog
        field={deletingField}
        open={deletingField !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingField(null);
        }}
      />
      <ViewFieldMapDialog
        field={viewingField}
        onOpenChange={(open) => {
          if (!open) setViewingField(null);
        }}
      />
      <AssignOfficerDialog
        target={assignTarget}
        onOpenChange={(open) => {
          if (!open) setAssignTarget(null);
        }}
      />
    </PageCard>
  );
}

type FieldItemActions = {
  field: FarmerField;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

function FieldRow({ field, onView, onEdit, onDelete }: FieldItemActions) {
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
      <TableCell>{field.assignedOfficer?.name ?? <EmptyValue />}</TableCell>
      <TableCell>{survey ? <ViewMapButton onClick={onView} /> : <EmptyValue />}</TableCell>
      <TableCell>
        <FieldRowActions onEdit={onEdit} onDelete={onDelete} />
      </TableCell>
    </TableRow>
  );
}

function FieldListItem({ field, onView, onEdit, onDelete }: FieldItemActions) {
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
          {field.assignedOfficer ? ` · ${field.assignedOfficer.name}` : ''}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        {survey ? <ViewMapButton className="min-h-11" onClick={onView} /> : null}
        <FieldRowActions className="min-h-11 min-w-11" onEdit={onEdit} onDelete={onDelete} />
      </ItemActions>
    </Item>
  );
}

function FieldRowActions({
  className,
  onEdit,
  onDelete,
}: {
  className?: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={className}
        aria-label="Edit field"
        onClick={onEdit}
      >
        <Pencil />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={className}
        aria-label="Delete field"
        onClick={onDelete}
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
