import { ChevronDownIcon, ChevronRightIcon, SearchIcon } from 'lucide-react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemHeader,
  ItemTitle,
} from '@/components/ui/item';
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ViewFieldMapDialog } from '@/features/farmer-profile/fields/components/view-field-map-dialog';
import type { FarmerField } from '@/features/farmer-profile/fields/types';
import { FieldsReportActions } from '@/features/field-operations/fields/components/FieldsReportActions';
import { FieldActivities } from '@/features/field-operations/fields/components/field-activities';
import { FieldMapCell } from '@/features/field-operations/fields/components/field-map-cell';
import {
  FIELD_LEAF_SPECS,
  FIELD_MAP_COLUMN_ID,
  type FieldLeafSpec,
  fieldReportColumns,
} from '@/features/field-operations/fields/components/field-report-columns';
import { useFieldsListTable } from '@/features/field-operations/fields/components/use-fields-list-table';
import {
  buildFieldGrid,
  type FieldGrid,
  type FieldPlacement,
} from '@/features/field-operations/fields/lib/build-field-grid';
import type { FieldMaster } from '@/features/field-operations/fields/types';
import {
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import { formatUpTo2Decimals } from '@/lib/format-number';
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

function cellValue(spec: FieldLeafSpec, placement: FieldPlacement<unknown>): React.ReactNode {
  if (placement.kind !== 'start') return null;
  if (spec.id === FIELD_MAP_COLUMN_ID) return null;
  return (spec.render as (item: unknown) => React.ReactNode)(placement.item);
}

function leafFieldCount(row: {
  getIsGrouped: () => boolean;
  subRows: Array<{ getIsGrouped: () => boolean; subRows: unknown[] }>;
}): number {
  if (!row.getIsGrouped()) return 1;
  return row.subRows.reduce((sum, child) => sum + leafFieldCount(child as typeof row), 0);
}

function groupLabel(row: {
  getVisibleCells: () => Array<{ getIsGrouped: () => boolean; getValue: () => unknown }>;
}) {
  const groupedCell = row.getVisibleCells().find((cell) => cell.getIsGrouped());
  const value = groupedCell?.getValue();
  return value == null || value === '' ? 'Blank' : String(value);
}

export function FieldsTable({ fields }: { fields: FieldMaster[] }) {
  const [expanded, setExpanded] = React.useState<ReadonlySet<string>>(() => new Set());
  const [viewingField, setViewingField] = React.useState<FieldMaster | null>(null);

  const table = useFieldsListTable({
    data: fields,
    columns: fieldReportColumns,
  });

  const grids = React.useMemo(() => {
    const map = new Map<string, FieldGrid>();
    for (const field of fields) {
      map.set(field.id, buildFieldGrid(field));
    }
    return map;
  }, [fields]);

  const rows = table.getRowModel().rows;
  const leafColumns = table.getVisibleLeafColumns();
  const searchQuery = typeof table.state.globalFilter === 'string' ? table.state.globalFilter : '';
  const leafFieldRows = table.getFilteredRowModel().flatRows.filter((row) => !row.getIsGrouped());
  const displayedRowCount = leafFieldRows.length;

  const toggle = (fieldId: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(fieldId)) next.delete(fieldId);
      else next.add(fieldId);
      return next;
    });

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <InputGroup className="w-full sm:max-w-xs">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Filter fields…"
            value={searchQuery}
            onChange={(event) => table.setGlobalFilter(event.target.value)}
          />
        </InputGroup>
        <FieldsReportActions table={table} displayedRowCount={displayedRowCount} />
      </div>

      <div className="hidden min-w-0 overflow-x-auto rounded-2xl border md:block">
        <table className="w-max min-w-full border-separate border-spacing-0 text-sm">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="border-0 hover:bg-transparent">
                {headerGroup.headers.map((header) => {
                  if (header.rowSpan === 0) return null;

                  const isGroup = header.subHeaders.length > 0;
                  const spec = FIELD_LEAF_SPECS.get(header.column.id);
                  const sorted = header.column.getIsSorted();
                  const canSort = header.column.getCanSort();

                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      rowSpan={header.rowSpan}
                      aria-sort={canSort ? ariaSortValue(sorted) : undefined}
                      className={cn(
                        'border-r border-b bg-muted',
                        isGroup
                          ? 'h-9 px-4 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase'
                          : 'h-10 px-4 font-semibold whitespace-nowrap',
                        spec?.align === 'right' && 'text-right',
                        spec?.columnClass,
                      )}
                    >
                      <div className={spec?.align === 'right' ? 'flex justify-end' : undefined}>
                        <MasterTableSortHeader
                          canSort={canSort}
                          sorted={sorted}
                          onToggle={header.column.getToggleSortingHandler()}
                        >
                          <table.FlexRender header={header} />
                        </MasterTableSortHeader>
                      </div>
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length ? (
              rows.flatMap((row) => {
                if (row.getIsGrouped()) {
                  const count = leafFieldCount(row);
                  return [
                    <TableRow
                      key={row.id}
                      className="border-0 bg-muted/70 shadow-[inset_3px_0_0_0] shadow-primary/35 hover:bg-muted/80"
                    >
                      <TableCell
                        colSpan={Math.max(leafColumns.length, 1)}
                        className="border-r border-b px-4 py-2"
                      >
                        <div
                          className="flex min-w-0 items-center gap-2"
                          style={{ paddingInlineStart: row.depth * 16 }}
                        >
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            className="size-7"
                            aria-label={row.getIsExpanded() ? 'Collapse group' : 'Expand group'}
                            onClick={row.getToggleExpandedHandler()}
                          >
                            <ChevronDownIcon
                              className={cn(
                                'size-4 transition-transform',
                                row.getIsExpanded() ? 'rotate-0' : '-rotate-90',
                              )}
                            />
                          </Button>
                          <span className="min-w-0 truncate font-medium">
                            {groupLabel(row)}
                            <span className="ml-2 font-normal text-muted-foreground">
                              {count.toLocaleString('en-IN')} {count === 1 ? 'field' : 'fields'}
                            </span>
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>,
                  ];
                }

                const grid = grids.get(row.original.id);
                if (!grid) return [];

                return Array.from({ length: grid.height }, (_, rowIndex) => (
                  <TableRow
                    // biome-ignore lint/suspicious/noArrayIndexKey: display rows of a field block have no ids of their own
                    key={`${row.id}-${rowIndex}`}
                    className="border-0 align-top hover:bg-transparent"
                  >
                    {leafColumns.map((column) => {
                      const spec = FIELD_LEAF_SPECS.get(column.id);
                      if (!spec) return null;

                      const placement = grid.lanes[spec.lane][rowIndex] as FieldPlacement<unknown>;
                      if (placement.kind === 'covered') return null;

                      const endsBlock = rowIndex + placement.span >= grid.height;
                      const value =
                        spec.id === FIELD_MAP_COLUMN_ID && placement.kind === 'start' ? (
                          <FieldMapCell
                            field={row.original}
                            onView={() => setViewingField(row.original)}
                          />
                        ) : (
                          cellValue(spec, placement)
                        );

                      return (
                        <TableCell
                          key={column.id}
                          rowSpan={placement.span}
                          className={cn(
                            'border-r border-b px-4 py-2 align-top whitespace-nowrap',
                            endsBlock && 'border-b-2 border-b-border',
                            spec.align === 'right' && 'text-right',
                            spec.wrap && 'min-w-56 whitespace-normal',
                            spec.columnClass,
                            placement.kind === 'empty' && 'bg-muted/30',
                          )}
                        >
                          {value}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ));
              })
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={Math.max(leafColumns.length, 1)} className="h-24 text-center">
                  No fields match this search.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </table>
      </div>

      <ItemGroup className="md:hidden">
        {rows.length ? (
          rows.map((row) => {
            if (row.getIsGrouped()) {
              const count = leafFieldCount(row);
              return (
                <Item key={row.id} variant="outline" size="sm" className="items-start bg-muted/50">
                  <ItemHeader className="gap-3">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      className="size-7 shrink-0"
                      aria-label={row.getIsExpanded() ? 'Collapse group' : 'Expand group'}
                      onClick={row.getToggleExpandedHandler()}
                    >
                      <ChevronDownIcon
                        className={cn(
                          'size-4 transition-transform',
                          row.getIsExpanded() ? 'rotate-0' : '-rotate-90',
                        )}
                      />
                    </Button>
                    <ItemContent className="min-w-0">
                      <ItemTitle>{groupLabel(row)}</ItemTitle>
                      <ItemDescription>
                        {count.toLocaleString('en-IN')} {count === 1 ? 'field' : 'fields'}
                      </ItemDescription>
                    </ItemContent>
                  </ItemHeader>
                </Item>
              );
            }

            const field = row.original;
            const isOpen = expanded.has(field.id);
            const panelId = `field-activities-mobile-${field.id}`;

            return (
              <Item key={field.id} variant="outline" size="sm" className="items-start">
                <ItemHeader className="gap-3">
                  <ItemContent className="min-w-0">
                    <ItemTitle>{field.name}</ItemTitle>
                    <ItemDescription>{field.farmer.name}</ItemDescription>
                  </ItemContent>
                  <span className="shrink-0 text-sm tabular-nums">
                    {formatUpTo2Decimals(field.acres)} ac
                  </span>
                </ItemHeader>
                <ItemContent>
                  <ItemDescription>{field.assignedOfficer.name}</ItemDescription>
                  <FieldMapCell
                    field={field}
                    viewClassName="min-h-11"
                    onView={() => setViewingField(field)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 w-full"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(field.id)}
                  >
                    {isOpen ? 'Hide activity' : 'Show activity'}
                    <ChevronRightIcon
                      data-icon="inline-end"
                      className={isOpen ? 'rotate-90 transition-transform' : 'transition-transform'}
                    />
                  </Button>
                  {isOpen ? (
                    <div id={panelId}>
                      <FieldActivities field={field} />
                    </div>
                  ) : null}
                </ItemContent>
              </Item>
            );
          })
        ) : (
          <div className="rounded-2xl border px-3 py-8 text-center text-sm text-muted-foreground">
            No fields match this search.
          </div>
        )}
      </ItemGroup>

      <ViewFieldMapDialog
        field={viewingField ? toFarmerField(viewingField) : null}
        onOpenChange={(open) => {
          if (!open) setViewingField(null);
        }}
      />
    </div>
  );
}
