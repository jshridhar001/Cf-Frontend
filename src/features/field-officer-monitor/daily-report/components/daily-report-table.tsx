import { createColumnHelper, tableFeatures, useTable } from '@tanstack/react-table';
import { ChevronRightIcon } from 'lucide-react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  Item,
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
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { DailyReportEntries } from '@/features/field-officer-monitor/daily-report/components/daily-report-entries';
import {
  COUNT_COLUMNS,
  formatReportDate,
} from '@/features/field-officer-monitor/daily-report/lib/format-daily-report';
import type {
  DailyReportCounts,
  DailyReportRow,
} from '@/features/field-officer-monitor/daily-report/types';
import { cn } from '@/lib/utils';

const reportTableFeatures = tableFeatures({});
type ReportTableFeatures = typeof reportTableFeatures;

function Count({ value }: { value: number }) {
  return (
    <span className={cn('tabular-nums', value === 0 && 'text-muted-foreground')}>{value}</span>
  );
}

const columnHelper = createColumnHelper<ReportTableFeatures, DailyReportRow>();

const columns = columnHelper.columns([
  columnHelper.accessor('date', {
    id: 'date',
    header: 'Date',
    cell: ({ row }) => (
      <span className="font-medium whitespace-nowrap">
        {formatReportDate(row.original.date) ?? row.original.date}
      </span>
    ),
  }),
  columnHelper.accessor((row) => row.officer.name, {
    id: 'officer',
    header: 'Officer',
    cell: ({ row }) => (
      <div className="flex min-w-0 flex-col">
        <span className="truncate font-medium">{row.original.officer.name}</span>
        <span className="truncate text-xs text-muted-foreground">{row.original.officer.email}</span>
      </div>
    ),
  }),
  ...COUNT_COLUMNS.map(({ key, label }) =>
    columnHelper.accessor((row) => row.counts[key], {
      id: key,
      header: label,
      cell: ({ getValue }) => <Count value={getValue()} />,
    }),
  ),
  columnHelper.accessor((row) => row.counts.total, {
    id: 'total',
    header: 'Total',
    cell: ({ getValue }) => <span className="font-semibold tabular-nums">{getValue()}</span>,
  }),
]);

const NUMERIC_COLUMN_IDS = new Set<string>([...COUNT_COLUMNS.map((c) => c.key), 'total']);

interface DailyReportTableProps {
  rows: DailyReportRow[];
  totals: DailyReportCounts;
  timezone: string;
  hideOfficerColumn?: boolean;
}

export function DailyReportTable({
  rows,
  totals,
  timezone,
  hideOfficerColumn = false,
}: DailyReportTableProps) {
  const [expanded, setExpanded] = React.useState<ReadonlySet<string>>(() => new Set());

  const visibleColumns = React.useMemo(
    () => (hideOfficerColumn ? columns.filter((column) => column.id !== 'officer') : columns),
    [hideOfficerColumn],
  );

  const table = useTable({
    features: reportTableFeatures,
    data: rows,
    columns: visibleColumns,
    getRowId: (row) => row.rowId,
  });

  const toggle = (rowId: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(rowId)) next.delete(rowId);
      else next.add(rowId);
      return next;
    });

  const leafColumns = table.getAllLeafColumns();
  const columnSpan = leafColumns.length + 1;

  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border md:block">
        <Table>
          <TableHeader className="bg-muted">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                <TableHead className="w-10 px-3 py-3.5">
                  <span className="sr-only">Expand</span>
                </TableHead>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={cn(
                      'h-auto px-4 py-3.5 font-semibold',
                      NUMERIC_COLUMN_IDS.has(header.column.id) && 'text-right',
                    )}
                  >
                    <table.FlexRender header={header} />
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => {
                const isOpen = expanded.has(row.id);
                const panelId = `daily-report-entries-${row.id}`;

                return (
                  <React.Fragment key={row.id}>
                    <TableRow data-state={isOpen ? 'selected' : undefined}>
                      <TableCell className="w-10 px-3 py-3">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          aria-label={`${isOpen ? 'Hide' : 'Show'} entries for ${row.original.officer.name} on ${row.original.date}`}
                          onClick={() => toggle(row.id)}
                        >
                          <ChevronRightIcon
                            className={cn('transition-transform', isOpen && 'rotate-90')}
                          />
                        </Button>
                      </TableCell>
                      {row.getAllCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cn(
                            'px-4 py-3',
                            NUMERIC_COLUMN_IDS.has(cell.column.id) && 'text-right',
                          )}
                        >
                          <table.FlexRender cell={cell} />
                        </TableCell>
                      ))}
                    </TableRow>
                    {isOpen ? (
                      <TableRow id={panelId} className="bg-muted/30 hover:bg-muted/30">
                        <TableCell colSpan={columnSpan} className="px-4 py-4 whitespace-normal">
                          <DailyReportEntries entries={row.original.entries} timezone={timezone} />
                        </TableCell>
                      </TableRow>
                    ) : null}
                  </React.Fragment>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={columnSpan} className="h-24 text-center">
                  No entries in this range.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
          {rows.length > 0 ? (
            <TableFooter>
              <TableRow className="hover:bg-transparent">
                <TableCell />
                {leafColumns.map((column, index) => (
                  <TableCell
                    key={column.id}
                    className={cn(
                      'px-4 py-3 font-medium',
                      NUMERIC_COLUMN_IDS.has(column.id) && 'text-right',
                    )}
                  >
                    {index === 0 ? (
                      'Total'
                    ) : NUMERIC_COLUMN_IDS.has(column.id) ? (
                      <Count value={totals[column.id as keyof DailyReportCounts]} />
                    ) : null}
                  </TableCell>
                ))}
              </TableRow>
            </TableFooter>
          ) : null}
        </Table>
      </div>

      <ItemGroup className="md:hidden">
        {rows.length ? (
          rows.map((row) => {
            const isOpen = expanded.has(row.rowId);
            const panelId = `daily-report-entries-mobile-${row.rowId}`;

            return (
              <Item key={row.rowId} variant="outline" size="sm" className="items-start">
                <ItemHeader className="gap-3">
                  <ItemContent className="min-w-0">
                    <ItemTitle>{formatReportDate(row.date) ?? row.date}</ItemTitle>
                    {hideOfficerColumn ? null : (
                      <ItemDescription>{row.officer.name}</ItemDescription>
                    )}
                  </ItemContent>
                  <span className="text-sm font-semibold tabular-nums">
                    {row.counts.total} {row.counts.total === 1 ? 'entry' : 'entries'}
                  </span>
                </ItemHeader>
                <ItemContent>
                  <div className="grid grid-cols-3 gap-x-3 gap-y-2 text-sm">
                    {COUNT_COLUMNS.map(({ key, label }) => (
                      <div key={key} className="flex flex-col gap-0.5">
                        <span className="text-xs text-muted-foreground">{label}</span>
                        <Count value={row.counts[key]} />
                      </div>
                    ))}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 w-full"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(row.rowId)}
                  >
                    {isOpen ? 'Hide entries' : 'Show entries'}
                    <ChevronRightIcon
                      data-icon="inline-end"
                      className={cn('transition-transform', isOpen && 'rotate-90')}
                    />
                  </Button>
                  {isOpen ? (
                    <div id={panelId}>
                      <DailyReportEntries entries={row.entries} timezone={timezone} />
                    </div>
                  ) : null}
                </ItemContent>
              </Item>
            );
          })
        ) : (
          <div className="rounded-2xl border px-3 py-8 text-center text-sm text-muted-foreground">
            No entries in this range.
          </div>
        )}
        {rows.length > 0 ? (
          <Item variant="outline" size="sm" className="items-start">
            <ItemHeader>
              <ItemTitle>Total</ItemTitle>
              <span className="text-sm font-semibold tabular-nums">{totals.total}</span>
            </ItemHeader>
            <ItemContent>
              <div className="grid grid-cols-3 gap-x-3 gap-y-2 text-sm">
                {COUNT_COLUMNS.map(({ key, label }) => (
                  <div key={key} className="flex flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">{label}</span>
                    <Count value={totals[key]} />
                  </div>
                ))}
              </div>
            </ItemContent>
          </Item>
        ) : null}
      </ItemGroup>
    </>
  );
}
