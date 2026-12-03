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
  cellValue,
  columnTotal,
  formatStockQuantity,
  type GenerationFilter,
  grandTotal,
  rowTotal,
  type StockMatrixRow,
  type StockView,
} from '@/features/cold-storage/lib/stock-overview';
import { cn } from '@/lib/utils';

function Quantity({ value, emphasize = false }: { value: number; emphasize?: boolean }) {
  return (
    <span
      className={cn(
        'tabular-nums',
        emphasize && 'font-medium text-primary',
        !emphasize && value === 0 && 'text-muted-foreground',
      )}
    >
      {formatStockQuantity(value)}
    </span>
  );
}

export function StockMatrixTable({
  title,
  description,
  nameHeader,
  rows,
  sizes,
  generationId,
  view,
}: {
  title: string;
  description: string;
  nameHeader: string;
  rows: StockMatrixRow[];
  sizes: string[];
  generationId: GenerationFilter;
  view: StockView;
}) {
  const total = grandTotal(rows, sizes, generationId, view);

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
                <TableHead className="font-semibold">{nameHeader}</TableHead>
                {sizes.map((size) => (
                  <TableHead key={size} className="text-right font-semibold">
                    {size}
                  </TableHead>
                ))}
                <TableHead className="text-right font-semibold">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length ? (
                rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    {sizes.map((size) => (
                      <TableCell key={size} className="text-right">
                        <Quantity value={cellValue(row, size, generationId, view)} />
                      </TableCell>
                    ))}
                    <TableCell className="text-right">
                      <Quantity value={rowTotal(row, sizes, generationId, view)} emphasize />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={sizes.length + 2} className="h-24 text-center">
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            {rows.length > 0 ? (
              <TableFooter>
                <TableRow className="hover:bg-transparent">
                  <TableCell className="font-semibold">Total</TableCell>
                  {sizes.map((size) => (
                    <TableCell key={size} className="text-right">
                      <Quantity value={columnTotal(rows, size, generationId, view)} />
                    </TableCell>
                  ))}
                  <TableCell className="text-right">
                    <Quantity value={total} emphasize />
                  </TableCell>
                </TableRow>
              </TableFooter>
            ) : null}
          </Table>
        </div>

        <ItemGroup className="md:hidden">
          {rows.length ? (
            rows.map((row) => {
              const lines = sizes
                .map((size) => ({ size, value: cellValue(row, size, generationId, view) }))
                .filter((line) => line.value !== 0);

              return (
                <Item key={row.id} variant="outline" size="sm" className="items-start">
                  <ItemHeader className="gap-3">
                    <ItemContent className="min-w-0">
                      <ItemTitle>{row.name}</ItemTitle>
                    </ItemContent>
                    <Quantity value={rowTotal(row, sizes, generationId, view)} emphasize />
                  </ItemHeader>
                  {lines.length > 0 ? (
                    <ItemContent>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                        {lines.map((line) => (
                          <ItemDescription key={line.size} className="flex justify-between gap-2">
                            <span>{line.size}</span>
                            <Quantity value={line.value} />
                          </ItemDescription>
                        ))}
                      </div>
                    </ItemContent>
                  ) : null}
                </Item>
              );
            })
          ) : (
            <div className="rounded-2xl border px-3 py-8 text-center text-sm text-muted-foreground">
              No results.
            </div>
          )}
        </ItemGroup>
        {rows.length > 0 ? (
          <div className="mt-3 flex items-center justify-between rounded-2xl border px-3.5 py-3 text-sm md:hidden">
            <span className="font-medium">Total</span>
            <Quantity value={total} emphasize />
          </div>
        ) : null}
      </PageCardContent>
    </PageCard>
  );
}
