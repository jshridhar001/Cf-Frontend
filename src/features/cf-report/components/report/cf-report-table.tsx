import { type SortingState, useTable } from '@tanstack/react-table';
import { type ReactNode, useMemo, useState } from 'react';
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LEAF_SPECS, reportColumns } from '@/features/cf-report/components/report/report-columns';
import {
  buildFarmerGrid,
  type FarmerGrid,
  type Placement,
} from '@/features/cf-report/lib/build-farmer-grid';
import type { CfFarmerEntry } from '@/features/cf-report/types';
import {
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import { masterTableFeatures } from '@/features/master/lib/master-table-features';
import { cn } from '@/lib/utils';

/** Height of the group header row; the leaf header row sticks right underneath it. */
const GROUP_ROW_HEIGHT = 'h-9';
const LEAF_ROW_TOP = 'top-9';

export function CfReportTable({ farmers }: { farmers: CfFarmerEntry[] }) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const grids = useMemo(() => {
    const map = new Map<string, FarmerGrid>();
    for (const entry of farmers) {
      map.set(entry.farmer.id, buildFarmerGrid(entry));
    }
    return map;
  }, [farmers]);

  const table = useTable({
    features: masterTableFeatures,
    data: farmers,
    columns: reportColumns,
    onSortingChange: setSorting,
    state: { sorting },
  });

  const rows = table.getRowModel().rows;
  const leafColumns = table.getAllLeafColumns();

  return (
    <div className="max-h-[75vh] overflow-auto rounded-2xl border">
      <table className="w-max min-w-full border-separate border-spacing-0 text-sm">
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup, depth) => (
            <TableRow key={headerGroup.id} className="border-0 hover:bg-transparent">
              {headerGroup.headers.map((header) => {
                if (header.rowSpan === 0) return null;

                const isGroup = header.subHeaders.length > 0;
                const spec = LEAF_SPECS.get(header.column.id);
                const sorted = header.column.getIsSorted();
                const canSort = header.column.getCanSort();

                return (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    rowSpan={header.rowSpan}
                    aria-sort={canSort ? ariaSortValue(sorted) : undefined}
                    className={cn(
                      'sticky border-r border-b bg-muted',
                      depth === 0 ? 'top-0' : LEAF_ROW_TOP,
                      isGroup
                        ? cn(
                            GROUP_ROW_HEIGHT,
                            'z-20 px-4 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase',
                          )
                        : 'z-20 h-10 px-4 font-semibold',
                      spec?.align === 'right' && 'text-right',
                      spec?.sticky && cn('z-30', spec.sticky),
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
              const grid = grids.get(row.original.farmer.id);
              if (!grid) return [];

              return Array.from({ length: grid.height }, (_, rowIndex) => (
                <TableRow
                  // biome-ignore lint/suspicious/noArrayIndexKey: display rows of a farmer block have no ids of their own
                  key={`${row.id}-${rowIndex}`}
                  className="border-0 align-top hover:bg-transparent"
                >
                  {leafColumns.map((column) => {
                    const spec = LEAF_SPECS.get(column.id);
                    if (!spec) return null;

                    const placement = grid.lanes[spec.lane][rowIndex] as Placement<unknown>;
                    if (placement.kind === 'covered') return null;

                    const endsBlock = rowIndex + placement.span >= grid.height;
                    const className = cn(
                      'border-r border-b px-4 py-2 align-top',
                      endsBlock && 'border-b-2 border-b-border',
                      spec.align === 'right' && 'text-right',
                      spec.wrap && 'min-w-56 whitespace-normal',
                      spec.sticky && cn('sticky z-10 bg-card', spec.sticky),
                      placement.kind === 'empty' && 'bg-muted/30',
                    );

                    return (
                      <TableCell key={column.id} rowSpan={placement.span} className={className}>
                        {placement.kind === 'start'
                          ? (spec.render as (item: unknown) => ReactNode)(placement.item)
                          : null}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ));
            })
          ) : (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={leafColumns.length} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </table>
    </div>
  );
}
