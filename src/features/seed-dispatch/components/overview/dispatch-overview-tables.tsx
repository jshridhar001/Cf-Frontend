import { useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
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
import {
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import type {
  DispatchOverviewRow,
  SeedSizeColumnGroup,
} from '@/features/seed-dispatch/lib/overview-totals';

type VisibleSizeColumn = {
  id: string;
  name: string;
  columnId: string;
};

type SortState = {
  id: string;
  direction: 'asc' | 'desc';
};

function SortableHead({
  id,
  align,
  sorted,
  onToggle,
  children,
}: {
  id: string;
  align?: 'right';
  sorted: false | 'asc' | 'desc';
  onToggle: (id: string) => void;
  children: string;
}) {
  return (
    <TableHead
      className={align === 'right' ? 'text-right' : undefined}
      aria-sort={ariaSortValue(sorted)}
    >
      <div className={align === 'right' ? 'flex justify-end' : undefined}>
        <MasterTableSortHeader canSort sorted={sorted} onToggle={() => onToggle(id)}>
          {children}
        </MasterTableSortHeader>
      </div>
    </TableHead>
  );
}

function compareSortValues(
  left: number | string | null,
  right: number | string | null,
  direction: 'asc' | 'desc',
) {
  const leftEmpty = left == null || left === '';
  const rightEmpty = right == null || right === '';
  if (leftEmpty && rightEmpty) return 0;
  if (leftEmpty) return 1;
  if (rightEmpty) return -1;
  if (typeof left === 'number' && typeof right === 'number') {
    return direction === 'asc' ? left - right : right - left;
  }
  const result = String(left).localeCompare(String(right), undefined, { numeric: true });
  return direction === 'asc' ? result : -result;
}

function Quantity({ value }: { value: number | string | null }) {
  if (value == null || value === '') {
    return <span className="text-muted-foreground">—</span>;
  }
  return <span className="tabular-nums">{value}</span>;
}

function sumNumbers(values: Array<number | null>) {
  if (values.every((value) => value == null)) return null;
  return values.reduce<number>((total, value) => total + (value ?? 0), 0);
}

function sumAcres(values: Array<string | null>) {
  if (values.every((value) => value == null)) return null;
  const cents = values.reduce((total, value) => {
    if (value == null) return total;
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return total;
    return total + Math.round(parsed * 100);
  }, 0);
  return (cents / 100).toFixed(2);
}

function Detail({ label, value }: { label: string; value: number | string | null }) {
  return (
    <ItemDescription>
      {label}: <Quantity value={value} />
    </ItemDescription>
  );
}

function rowTotals(rows: DispatchOverviewRow[]) {
  return {
    contractedBags: sumNumbers(rows.map((row) => row.contractedBags)),
    contractedAcres: sumAcres(rows.map((row) => row.contractedAcres)),
    requestedBags: sumNumbers(rows.map((row) => row.requestedBags)),
    requestedAcres: sumAcres(rows.map((row) => row.requestedAcres)),
  };
}

function dispatchedBagsForGeneration(row: DispatchOverviewRow, sizes: VisibleSizeColumn[]) {
  return sizes.reduce((total, size) => total + (row.dispatchedByColumn[size.columnId] ?? 0), 0);
}

function dispatchedAcresForGeneration(row: DispatchOverviewRow, sizes: VisibleSizeColumn[]) {
  if (dispatchedBagsForGeneration(row, sizes) === 0) return '0.00';
  const acres = sizes.map((size) => row.dispatchedAcresByColumn[size.columnId] ?? null);
  if (acres.every((value) => value == null)) return null;
  return sumAcres(acres);
}

function columnTotal(rows: DispatchOverviewRow[], columnId: string) {
  return sumNumbers(rows.map((row) => row.dispatchedByColumn[columnId] ?? null));
}

function sizesForGeneration(sizeColumns: SeedSizeColumnGroup[], generationId: string | null) {
  if (!generationId) return [];

  return sizeColumns.flatMap((size) => {
    const generation = size.generations.find((item) => item.generationId === generationId);
    if (!generation) return [];
    return [{ id: size.id, name: size.name, columnId: generation.id }];
  });
}

function dispatchedSizeLines(row: DispatchOverviewRow, sizes: VisibleSizeColumn[]) {
  return sizes.flatMap((size) => {
    const bags = row.dispatchedByColumn[size.columnId];
    if (bags == null) return [];
    return [{ id: size.columnId, label: size.name, bags }];
  });
}

export function DispatchOverviewTable({
  title,
  description,
  nameHeader,
  rows,
  sizeColumns,
  generationId,
  pinLastRowId,
}: {
  title: string;
  description: string;
  nameHeader: string;
  rows: DispatchOverviewRow[];
  sizeColumns: SeedSizeColumnGroup[];
  generationId: string | null;
  pinLastRowId?: string;
}) {
  const totals = rowTotals(rows);
  const visibleSizes = sizesForGeneration(sizeColumns, generationId);
  const dispatchedBags = (row: DispatchOverviewRow) =>
    generationId ? dispatchedBagsForGeneration(row, visibleSizes) : row.dispatchedBags;
  const dispatchedBagsTotal = rows.reduce((total, row) => total + dispatchedBags(row), 0);
  const dispatchedAcres = (row: DispatchOverviewRow) =>
    generationId
      ? dispatchedAcresForGeneration(row, visibleSizes)
      : row.dispatchedBags === 0
        ? '0.00'
        : sumAcres(Object.values(row.dispatchedAcresByColumn));
  const dispatchedAcresTotal = sumAcres(rows.map((row) => dispatchedAcres(row)));
  const [sort, setSort] = useState<SortState>({ id: 'name', direction: 'asc' });
  const activeSort =
    sort.id.startsWith('size:') && !visibleSizes.some((size) => sort.id === `size:${size.columnId}`)
      ? { id: 'name', direction: 'asc' as const }
      : sort;

  function toggleSort(id: string) {
    setSort((current) =>
      current.id === id
        ? { id, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { id, direction: 'asc' },
    );
  }

  function sortValue(row: DispatchOverviewRow, id: string) {
    if (id === 'name') return row.name;
    if (id === 'contractedBags') return row.contractedBags;
    if (id === 'contractedAcres')
      return row.contractedAcres == null ? null : Number(row.contractedAcres);
    if (id === 'requestedBags') return row.requestedBags;
    if (id === 'requestedAcres')
      return row.requestedAcres == null ? null : Number(row.requestedAcres);
    if (id === 'dispatchedAcres') {
      const value = dispatchedAcres(row);
      return value == null ? null : Number(value);
    }
    if (id === 'dispatchedBags') return dispatchedBags(row);
    if (id.startsWith('size:')) return row.dispatchedByColumn[id.slice('size:'.length)] ?? null;
    return null;
  }

  const sortedRows = [...rows]
    .sort((left, right) =>
      compareSortValues(
        sortValue(left, activeSort.id),
        sortValue(right, activeSort.id),
        activeSort.direction,
      ),
    )
    .sort((left, right) => {
      if (!pinLastRowId || left.id === right.id) return 0;
      if (left.id === pinLastRowId) return 1;
      if (right.id === pinLastRowId) return -1;
      return 0;
    });

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription className="hidden sm:block">{description}</CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No seed contracts.</p>
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-2xl border md:block">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow className="hover:bg-transparent">
                    <SortableHead
                      id="name"
                      sorted={activeSort.id === 'name' ? activeSort.direction : false}
                      onToggle={toggleSort}
                    >
                      {nameHeader}
                    </SortableHead>
                    <SortableHead
                      id="contractedBags"
                      align="right"
                      sorted={activeSort.id === 'contractedBags' ? activeSort.direction : false}
                      onToggle={toggleSort}
                    >
                      Contracted bags
                    </SortableHead>
                    <SortableHead
                      id="contractedAcres"
                      align="right"
                      sorted={activeSort.id === 'contractedAcres' ? activeSort.direction : false}
                      onToggle={toggleSort}
                    >
                      Contracted acres
                    </SortableHead>
                    <SortableHead
                      id="requestedBags"
                      align="right"
                      sorted={activeSort.id === 'requestedBags' ? activeSort.direction : false}
                      onToggle={toggleSort}
                    >
                      Requested bags
                    </SortableHead>
                    <SortableHead
                      id="requestedAcres"
                      align="right"
                      sorted={activeSort.id === 'requestedAcres' ? activeSort.direction : false}
                      onToggle={toggleSort}
                    >
                      Requested acres
                    </SortableHead>
                    <SortableHead
                      id="dispatchedAcres"
                      align="right"
                      sorted={activeSort.id === 'dispatchedAcres' ? activeSort.direction : false}
                      onToggle={toggleSort}
                    >
                      Dispatched (in acres)
                    </SortableHead>
                    <SortableHead
                      id="dispatchedBags"
                      align="right"
                      sorted={activeSort.id === 'dispatchedBags' ? activeSort.direction : false}
                      onToggle={toggleSort}
                    >
                      Dispatched (in bags)
                    </SortableHead>
                    {visibleSizes.map((size) => (
                      <SortableHead
                        key={size.id}
                        id={`size:${size.columnId}`}
                        align="right"
                        sorted={
                          activeSort.id === `size:${size.columnId}` ? activeSort.direction : false
                        }
                        onToggle={toggleSort}
                      >
                        {size.name}
                      </SortableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedRows.map((row) => (
                    <TableRow key={row.id} className="hover:bg-transparent">
                      <TableCell className="whitespace-normal">
                        <div className="flex min-w-0 flex-col">
                          <span>{row.name}</span>
                          {row.detail ? (
                            <span className="text-sm text-muted-foreground">{row.detail}</span>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Quantity value={row.contractedBags} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Quantity value={row.contractedAcres} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Quantity value={row.requestedBags} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Quantity value={row.requestedAcres} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Quantity value={dispatchedAcres(row)} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Quantity value={dispatchedBags(row)} />
                      </TableCell>
                      {visibleSizes.map((size) => (
                        <TableCell key={size.id} className="text-right">
                          <Quantity value={row.dispatchedByColumn[size.columnId] ?? null} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
                <TableFooter>
                  <TableRow className="hover:bg-transparent">
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">
                      <Quantity value={totals.contractedBags} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Quantity value={totals.contractedAcres} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Quantity value={totals.requestedBags} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Quantity value={totals.requestedAcres} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Quantity value={dispatchedAcresTotal} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Quantity value={dispatchedBagsTotal} />
                    </TableCell>
                    {visibleSizes.map((size) => (
                      <TableCell key={size.id} className="text-right">
                        <Quantity value={columnTotal(rows, size.columnId)} />
                      </TableCell>
                    ))}
                  </TableRow>
                </TableFooter>
              </Table>
            </div>
            <ItemGroup className="md:hidden">
              {sortedRows.map((row) => (
                <Item key={row.id} variant="outline" size="sm" className="items-start">
                  <ItemHeader>
                    <ItemTitle>{row.name}</ItemTitle>
                  </ItemHeader>
                  <ItemContent>
                    {row.detail ? <ItemDescription>{row.detail}</ItemDescription> : null}
                    <Detail label="Contracted bags" value={row.contractedBags} />
                    <Detail label="Contracted acres" value={row.contractedAcres} />
                    <Detail label="Requested bags" value={row.requestedBags} />
                    <Detail label="Requested acres" value={row.requestedAcres} />
                    <Detail label="Dispatched (in acres)" value={dispatchedAcres(row)} />
                    <Detail label="Dispatched (in bags)" value={dispatchedBags(row)} />
                    {dispatchedSizeLines(row, visibleSizes).map((line) => (
                      <Detail key={line.id} label={line.label} value={line.bags} />
                    ))}
                  </ItemContent>
                </Item>
              ))}
              <Item variant="outline" size="sm" className="items-start">
                <ItemHeader>
                  <ItemTitle>Total</ItemTitle>
                </ItemHeader>
                <ItemContent>
                  <Detail label="Contracted bags" value={totals.contractedBags} />
                  <Detail label="Contracted acres" value={totals.contractedAcres} />
                  <Detail label="Requested bags" value={totals.requestedBags} />
                  <Detail label="Requested acres" value={totals.requestedAcres} />
                  <Detail label="Dispatched (in acres)" value={dispatchedAcresTotal} />
                  <Detail label="Dispatched (in bags)" value={dispatchedBagsTotal} />
                  {visibleSizes.map((size) => {
                    const bags = columnTotal(rows, size.columnId);
                    if (bags == null) return null;
                    return <Detail key={size.columnId} label={size.name} value={bags} />;
                  })}
                </ItemContent>
              </Item>
            </ItemGroup>
          </>
        )}
      </PageCardContent>
    </PageCard>
  );
}
