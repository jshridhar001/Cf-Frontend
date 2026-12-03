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
import type {
  DispatchOverviewRow,
  SeedSizeColumnGroup,
} from '@/features/seed-dispatch/lib/overview-totals';

type VisibleSizeColumn = {
  id: string;
  name: string;
  columnId: string;
};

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
}: {
  title: string;
  description: string;
  nameHeader: string;
  rows: DispatchOverviewRow[];
  sizeColumns: SeedSizeColumnGroup[];
  generationId: string | null;
}) {
  const totals = rowTotals(rows);
  const visibleSizes = sizesForGeneration(sizeColumns, generationId);
  const dispatchedBags = (row: DispatchOverviewRow) =>
    generationId ? dispatchedBagsForGeneration(row, visibleSizes) : row.dispatchedBags;
  const dispatchedBagsTotal = rows.reduce((total, row) => total + dispatchedBags(row), 0);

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
                    <TableHead>{nameHeader}</TableHead>
                    <TableHead className="text-right">Contracted bags</TableHead>
                    <TableHead className="text-right">Contracted acres</TableHead>
                    <TableHead className="text-right">Requested bags</TableHead>
                    <TableHead className="text-right">Requested acres</TableHead>
                    <TableHead className="text-right">Dispatched bags</TableHead>
                    {visibleSizes.map((size) => (
                      <TableHead key={size.id} className="text-right">
                        {size.name}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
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
              {rows.map((row) => (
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
                    <Detail label="Dispatched bags" value={dispatchedBags(row)} />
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
                  <Detail label="Dispatched bags" value={dispatchedBagsTotal} />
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
