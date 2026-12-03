import { useMemo } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { Item, ItemContent, ItemGroup, ItemHeader, ItemTitle } from '@/components/ui/item';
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
  ContractedStatusAmounts,
  formatContractedAmount,
} from '@/features/seed-contract/components/overview/contracted-status-amounts';
import {
  type ContractedAreaRow,
  type ContractedQuantity,
  type ContractedStatusSplit,
  sumContractedAreaRows,
} from '@/features/seed-contract/lib/contracted-area';

function QuantityFigure({
  total,
  byStatus,
  unit,
  layout,
}: {
  total: ContractedQuantity;
  byStatus: ContractedStatusSplit;
  unit: 'acres' | 'bags';
  layout: 'inline' | 'stack';
}) {
  return (
    <div className={layout === 'inline' ? 'flex flex-col items-end gap-1' : 'flex flex-col gap-1'}>
      <span className="tabular-nums">{formatContractedAmount(total, unit)}</span>
      <ContractedStatusAmounts byStatus={byStatus} unit={unit} layout={layout} />
    </div>
  );
}

export function ContractedAreaBreakdown({
  title,
  nameHeader,
  rows,
  description = 'Contracted acres and bags, with approved, pending, and rejected amounts.',
}: {
  title: string;
  nameHeader: string;
  rows: ContractedAreaRow[];
  description?: string;
}) {
  const totals = useMemo(() => sumContractedAreaRows(rows), [rows]);

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription className="hidden sm:block">{description}</CardDescription>
      </PageCardHeader>
      <PageCardContent>
        <div className="hidden overflow-hidden rounded-2xl border md:block">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow className="hover:bg-transparent">
                <TableHead>{nameHeader}</TableHead>
                <TableHead className="text-right">Acres</TableHead>
                <TableHead className="text-right">Bags</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-transparent">
                  <TableCell className="whitespace-normal">{row.name}</TableCell>
                  <TableCell className="whitespace-normal">
                    <QuantityFigure
                      total={row.total}
                      byStatus={row.byStatus}
                      unit="acres"
                      layout="inline"
                    />
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    <QuantityFigure
                      total={row.total}
                      byStatus={row.byStatus}
                      unit="bags"
                      layout="inline"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            {rows.length > 0 ? (
              <TableFooter>
                <TableRow className="hover:bg-transparent">
                  <TableCell>Total</TableCell>
                  <TableCell className="whitespace-normal">
                    <QuantityFigure
                      total={totals.total}
                      byStatus={totals.byStatus}
                      unit="acres"
                      layout="inline"
                    />
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    <QuantityFigure
                      total={totals.total}
                      byStatus={totals.byStatus}
                      unit="bags"
                      layout="inline"
                    />
                  </TableCell>
                </TableRow>
              </TableFooter>
            ) : null}
          </Table>
        </div>

        <ItemGroup className="md:hidden">
          {rows.map((row) => (
            <Item key={row.id} variant="outline" size="sm" className="items-start">
              <ItemHeader>
                <ItemTitle>{row.name}</ItemTitle>
              </ItemHeader>
              <ItemContent className="gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">Acres</span>
                  <QuantityFigure
                    total={row.total}
                    byStatus={row.byStatus}
                    unit="acres"
                    layout="stack"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">Bags</span>
                  <QuantityFigure
                    total={row.total}
                    byStatus={row.byStatus}
                    unit="bags"
                    layout="stack"
                  />
                </div>
              </ItemContent>
            </Item>
          ))}
          {rows.length > 0 ? (
            <Item variant="outline" size="sm" className="items-start">
              <ItemHeader>
                <ItemTitle>Total</ItemTitle>
              </ItemHeader>
              <ItemContent className="gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">Acres</span>
                  <QuantityFigure
                    total={totals.total}
                    byStatus={totals.byStatus}
                    unit="acres"
                    layout="stack"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-sm text-muted-foreground">Bags</span>
                  <QuantityFigure
                    total={totals.total}
                    byStatus={totals.byStatus}
                    unit="bags"
                    layout="stack"
                  />
                </div>
              </ItemContent>
            </Item>
          ) : null}
        </ItemGroup>
      </PageCardContent>
    </PageCard>
  );
}
