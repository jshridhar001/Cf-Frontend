import { DragDropProvider } from '@dnd-kit/react';
import { isSortable, useSortable } from '@dnd-kit/react/sortable';
import type { GroupingState, SortingState } from '@tanstack/react-table';
import { ArrowDownAZIcon, ArrowUpAZIcon, GripVerticalIcon, PlusIcon, XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { SeedDispatchReportTable } from '@/features/seed-dispatch/components/report/use-seed-dispatch-report-table';
import {
  getColumnFilterLabel,
  moveItem,
} from '@/features/seed-dispatch/components/report/view-filters/helpers';
import { isHierarchyColumnId } from '@/features/seed-dispatch/lib/report-hierarchy-sort';

const SORTABLE_TYPE = 'seed-dispatch-report-grouping';
const NO_SORT_VALUE = '__none__';

function SortableGroupRow({
  id,
  index,
  label,
  onRemove,
}: {
  id: string;
  index: number;
  label: string;
  onRemove: () => void;
}) {
  const { ref, isDragging } = useSortable({
    id,
    index,
    type: SORTABLE_TYPE,
    accept: SORTABLE_TYPE,
  });

  return (
    <div
      ref={ref}
      className="flex min-h-11 items-center gap-3 rounded-xl border bg-card px-3"
      style={{ opacity: isDragging ? 0.6 : 1 }}
    >
      <GripVerticalIcon className="size-4 shrink-0 text-muted-foreground" />
      <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
        {index + 1}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium">{label}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Remove ${label}`}
        onClick={onRemove}
      >
        <XIcon />
      </Button>
    </div>
  );
}

export function OrganizeTab({
  table,
  grouping,
  sorting,
  onGroupingChange,
  onSortingChange,
}: {
  table: SeedDispatchReportTable;
  grouping: GroupingState;
  sorting: SortingState;
  onGroupingChange: (next: GroupingState) => void;
  onSortingChange: (next: SortingState) => void;
}) {
  const groupable = table
    .getAllLeafColumns()
    .filter((column) => column.getCanGroup() && !isHierarchyColumnId(column.id));
  const available = groupable.filter((column) => !grouping.includes(column.id));
  const sortable = table
    .getAllLeafColumns()
    .filter((column) => column.getCanSort() && !isHierarchyColumnId(column.id));
  const primarySort = sorting[0];
  const sortColumnId = primarySort?.id ?? NO_SORT_VALUE;
  const sortDescending = primarySort?.desc ?? false;

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-medium">Group by</h3>
            <p className="text-xs text-muted-foreground">
              Nest rows under stations, varieties, status, and more.
            </p>
          </div>
          {grouping.length > 0 ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => onGroupingChange([])}>
              Clear all
            </Button>
          ) : null}
        </div>

        {grouping.length === 0 ? (
          <p className="rounded-xl border border-dashed px-3 py-4 text-sm text-muted-foreground">
            Add a column below. Drag to change group order.
          </p>
        ) : (
          <DragDropProvider
            onDragEnd={(event) => {
              if (event.canceled) return;
              const { source } = event.operation;
              if (!isSortable(source)) return;
              if (source.initialIndex === source.index) return;
              onGroupingChange(moveItem(grouping, source.initialIndex, source.index));
            }}
          >
            <div className="flex flex-col gap-2">
              {grouping.map((id, index) => {
                const column = groupable.find((entry) => entry.id === id);
                return (
                  <SortableGroupRow
                    key={id}
                    id={id}
                    index={index}
                    label={column ? getColumnFilterLabel(column) : id}
                    onRemove={() => onGroupingChange(grouping.filter((entry) => entry !== id))}
                  />
                );
              })}
            </div>
          </DragDropProvider>
        )}

        <div className="flex flex-col gap-2">
          <h4 className="text-xs font-medium text-muted-foreground">Available</h4>
          {available.length === 0 ? (
            <p className="text-sm text-muted-foreground">All groupable columns are in use.</p>
          ) : (
            available.map((column) => (
              <div
                key={column.id}
                className="flex min-h-11 items-center justify-between gap-3 rounded-xl border bg-card px-3"
              >
                <span className="truncate text-sm font-medium">{getColumnFilterLabel(column)}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onGroupingChange([...grouping, column.id])}
                >
                  <PlusIcon data-icon="inline-start" />
                  Add
                </Button>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-medium">Sort by</h3>
          <p className="text-xs text-muted-foreground">
            Choose one column. You can also click column headers in the table.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <div className="flex flex-col gap-2">
            <Label htmlFor="report-sort-column">Column</Label>
            <Select
              value={sortColumnId}
              onValueChange={(value) => {
                if (!value || value === NO_SORT_VALUE) {
                  onSortingChange([]);
                  return;
                }
                onSortingChange([{ id: value, desc: sortDescending }]);
              }}
            >
              <SelectTrigger id="report-sort-column" className="h-11 w-full">
                <SelectValue placeholder="No sorting" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_SORT_VALUE}>No sorting</SelectItem>
                {sortable.map((column) => (
                  <SelectItem key={column.id} value={column.id}>
                    {getColumnFilterLabel(column)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Direction</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={!sortDescending && primarySort ? 'default' : 'outline'}
                className="min-h-11 flex-1"
                disabled={!primarySort}
                onClick={() => {
                  if (!primarySort) return;
                  onSortingChange([{ id: primarySort.id, desc: false }]);
                }}
              >
                <ArrowUpAZIcon data-icon="inline-start" />A → Z
              </Button>
              <Button
                type="button"
                variant={sortDescending && primarySort ? 'default' : 'outline'}
                className="min-h-11 flex-1"
                disabled={!primarySort}
                onClick={() => {
                  if (!primarySort) return;
                  onSortingChange([{ id: primarySort.id, desc: true }]);
                }}
              >
                <ArrowDownAZIcon data-icon="inline-start" />Z → A
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
