import { type ColumnFiltersState, type SortingState, useTable } from '@tanstack/react-table';
import { PlusIcon, SearchIcon } from 'lucide-react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemHeader,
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
import {
  type AttendanceTableMeta,
  type AttendanceTableRow,
  createAttendanceColumns,
} from '@/features/field-officer-attendance/components/attendance-table-column';
import {
  formatAttendanceDate,
  formatAttendanceTime,
} from '@/features/field-officer-attendance/lib/format-attendance';
import { MasterRowActions } from '@/features/master/components/master-row-actions';
import {
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import { masterTableFeatures } from '@/features/master/lib/master-table-features';

interface AttendanceTableProps {
  data: AttendanceTableRow[];
  showOfficer: boolean;
  onAdd?: () => void;
  onEdit?: (attendance: AttendanceTableRow) => void;
  onDelete?: (attendance: AttendanceTableRow) => void;
}

export function AttendanceTable({
  data,
  showOfficer,
  onAdd,
  onEdit,
  onDelete,
}: AttendanceTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: 'attendanceDate', desc: true },
  ]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const columns = React.useMemo(() => createAttendanceColumns(showOfficer), [showOfficer]);

  const table = useTable({
    features: masterTableFeatures,
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    meta: {
      showOfficer,
      onEdit,
      onDelete,
    } satisfies AttendanceTableMeta,
    state: {
      sorting,
      columnFilters,
    },
  });

  const searchColumnId = showOfficer ? 'officer' : 'attendanceDate';
  const searchFilter =
    (table.getColumn(searchColumnId)?.getFilterValue() as string | undefined) ?? '';

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
        <InputGroup className="w-full sm:max-w-xs">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            placeholder={showOfficer ? 'Filter by officer…' : 'Filter by date…'}
            value={searchFilter}
            onChange={(event) =>
              table.getColumn(searchColumnId)?.setFilterValue(event.target.value)
            }
          />
        </InputGroup>
        <div className="hidden items-center gap-2 sm:ml-auto md:flex">
          <Button type="button" size="sm" onClick={onAdd}>
            <PlusIcon data-icon="inline-start" />
            Log attendance
          </Button>
        </div>
      </div>

      <div className="hidden overflow-hidden rounded-2xl border md:block">
        <Table>
          <TableHeader className="bg-muted">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();

                  return (
                    <TableHead
                      key={header.id}
                      className="font-semibold"
                      aria-sort={canSort ? ariaSortValue(sorted) : undefined}
                    >
                      {header.isPlaceholder ? null : (
                        <MasterTableSortHeader
                          canSort={canSort}
                          sorted={sorted}
                          onToggle={header.column.getToggleSortingHandler()}
                        >
                          <table.FlexRender header={header} />
                        </MasterTableSortHeader>
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getAllCells().map((cell) => {
                    const isRemarks = cell.column.id === 'remarks';
                    const wraps =
                      isRemarks ||
                      cell.column.id === 'startingLocation' ||
                      cell.column.id === 'endingLocation' ||
                      cell.column.id === 'fields';

                    return (
                      <TableCell
                        key={cell.id}
                        className={
                          isRemarks
                            ? 'min-w-56 max-w-sm py-4 align-top whitespace-normal'
                            : wraps
                              ? 'min-w-48 max-w-xs py-4 align-top whitespace-normal'
                              : 'py-4 align-top'
                        }
                      >
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No attendance records yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <ItemGroup className="md:hidden">
        {table.getRowModel().rows.length ? (
          table.getRowModel().rows.map((row) => {
            const attendance = row.original;
            return (
              <Item key={row.id} variant="outline" size="sm" className="items-start">
                <ItemHeader className="gap-3">
                  <ItemContent className="min-w-0 pr-1">
                    <ItemTitle>{formatAttendanceDate(attendance.attendanceDate)}</ItemTitle>
                    <ItemDescription>
                      {showOfficer ? `${attendance.officer.name} · ` : ''}
                      {formatAttendanceTime(attendance.startTime)} –{' '}
                      {formatAttendanceTime(attendance.endTime)}
                      {attendance.kmsTravelled?.trim()
                        ? ` · ${attendance.kmsTravelled.trim()} km`
                        : ''}
                    </ItemDescription>
                    {(attendance.startingLocation?.trim() ||
                      attendance.endingLocation?.trim()) && (
                      <p className="mt-1 text-xs leading-snug break-words text-muted-foreground">
                        {[attendance.startingLocation?.trim(), attendance.endingLocation?.trim()]
                          .filter(Boolean)
                          .join(' → ')}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-1">
                      {attendance.fields.map((field) => (
                        <Badge key={field.id} variant="secondary" className="font-normal">
                          {field.name}
                        </Badge>
                      ))}
                    </div>
                    {attendance.remarks?.trim() ? (
                      <p className="mt-2 text-xs leading-snug break-words text-muted-foreground">
                        {attendance.remarks}
                      </p>
                    ) : null}
                  </ItemContent>
                  <ItemActions className="shrink-0 self-start">
                    <MasterRowActions
                      onEdit={() => onEdit?.(attendance)}
                      onDelete={() => onDelete?.(attendance)}
                    />
                  </ItemActions>
                </ItemHeader>
              </Item>
            );
          })
        ) : (
          <div className="rounded-2xl border px-3 py-8 text-center text-sm text-muted-foreground">
            No attendance records yet.
          </div>
        )}
      </ItemGroup>
    </div>
  );
}
