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
import { SeedContractStatusBadge } from '@/features/seed-contract/components/data-entries/contract-cells';
import type {
  ExtraBagRow,
  RemainingContractRow,
} from '@/features/seed-requisition/lib/overview-contract-gaps';

function Quantity({ value }: { value: number | string | null }) {
  if (value == null || value === '') {
    return <span className="text-muted-foreground">—</span>;
  }
  return <span className="tabular-nums">{value}</span>;
}

function FarmerLabel({
  name,
  familyName,
  stationName,
}: {
  name: string;
  familyName: string | null;
  stationName: string;
}) {
  const detail = [stationName, familyName].filter(Boolean).join(' · ');
  return (
    <div className="flex min-w-0 flex-col">
      <span>{name}</span>
      {detail ? <span className="text-sm text-muted-foreground">{detail}</span> : null}
    </div>
  );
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
  if (value == null || value === '') return null;
  return (
    <ItemDescription>
      {label}: <span className="tabular-nums">{value}</span>
    </ItemDescription>
  );
}

export function RemainingContractsTable({ rows }: { rows: RemainingContractRow[] }) {
  const totals = {
    contractedBags: sumNumbers(rows.map((row) => row.contractedBags)),
    requestedBags: sumNumbers(rows.map((row) => row.requestedBags)),
    remainingBags: sumNumbers(rows.map((row) => row.remainingBags)),
    contractedAcres: sumAcres(rows.map((row) => row.contractedAcres)),
    requestedAcres: sumAcres(rows.map((row) => row.requestedAcres)),
    remainingAcres: sumAcres(rows.map((row) => row.remainingAcres)),
  };

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Contracted more than requested</CardTitle>
        <CardDescription className="hidden sm:block">
          Farmers who still have contracted bags or acres that were not requested.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">Every contract has been fully requested.</p>
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-2xl border md:block">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Farmer</TableHead>
                    <TableHead>Variety</TableHead>
                    <TableHead className="text-right">Contracted bags</TableHead>
                    <TableHead className="text-right">Requested bags</TableHead>
                    <TableHead className="text-right">Remaining bags</TableHead>
                    <TableHead className="text-right">Contracted acres</TableHead>
                    <TableHead className="text-right">Requested acres</TableHead>
                    <TableHead className="text-right">Remaining acres</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.id} className="hover:bg-transparent">
                      <TableCell className="whitespace-normal">
                        <FarmerLabel
                          name={row.farmerName}
                          familyName={row.familyName}
                          stationName={row.stationName}
                        />
                      </TableCell>
                      <TableCell>{row.varietyName}</TableCell>
                      <TableCell className="text-right">
                        <Quantity value={row.contractedBags} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Quantity value={row.requestedBags} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Quantity value={row.remainingBags} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Quantity value={row.contractedAcres} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Quantity value={row.requestedAcres} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Quantity value={row.remainingAcres} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableFooter>
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={2}>Total</TableCell>
                    <TableCell className="text-right">
                      <Quantity value={totals.contractedBags} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Quantity value={totals.requestedBags} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Quantity value={totals.remainingBags} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Quantity value={totals.contractedAcres} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Quantity value={totals.requestedAcres} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Quantity value={totals.remainingAcres} />
                    </TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </div>
            <ItemGroup className="md:hidden">
              {rows.map((row) => (
                <Item key={row.id} variant="outline" size="sm" className="items-start">
                  <ItemHeader>
                    <ItemTitle>{row.farmerName}</ItemTitle>
                  </ItemHeader>
                  <ItemContent>
                    <ItemDescription>
                      {[row.stationName, row.familyName, row.varietyName]
                        .filter(Boolean)
                        .join(' · ')}
                    </ItemDescription>
                    <Detail label="Contracted bags" value={row.contractedBags} />
                    <Detail label="Requested bags" value={row.requestedBags} />
                    <Detail label="Remaining bags" value={row.remainingBags} />
                    <Detail label="Contracted acres" value={row.contractedAcres} />
                    <Detail label="Requested acres" value={row.requestedAcres} />
                    <Detail label="Remaining acres" value={row.remainingAcres} />
                  </ItemContent>
                </Item>
              ))}
              <Item variant="outline" size="sm" className="items-start">
                <ItemHeader>
                  <ItemTitle>Total</ItemTitle>
                </ItemHeader>
                <ItemContent>
                  <Detail label="Contracted bags" value={totals.contractedBags} />
                  <Detail label="Requested bags" value={totals.requestedBags} />
                  <Detail label="Remaining bags" value={totals.remainingBags} />
                  <Detail label="Contracted acres" value={totals.contractedAcres} />
                  <Detail label="Requested acres" value={totals.requestedAcres} />
                  <Detail label="Remaining acres" value={totals.remainingAcres} />
                </ItemContent>
              </Item>
            </ItemGroup>
          </>
        )}
      </PageCardContent>
    </PageCard>
  );
}

export function ExtraBagsTable({ rows }: { rows: ExtraBagRow[] }) {
  const requestedBags = sumNumbers(rows.map((row) => row.requestedBags));

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Extra bags</CardTitle>
        <CardDescription className="hidden sm:block">
          Requisitions that record bags. These are the extra bags sent to the farmer, next to the
          contracted quantity.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No requisitions record bags.</p>
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-2xl border md:block">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Farmer</TableHead>
                    <TableHead>Variety</TableHead>
                    <TableHead className="text-right">Requested bags</TableHead>
                    <TableHead className="text-right">Contracted bags</TableHead>
                    <TableHead className="text-right">Contracted acres</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.id} className="hover:bg-transparent">
                      <TableCell className="whitespace-normal">
                        <FarmerLabel
                          name={row.farmerName}
                          familyName={row.familyName}
                          stationName={row.stationName}
                        />
                      </TableCell>
                      <TableCell>{row.varietyName}</TableCell>
                      <TableCell className="text-right">
                        <Quantity value={row.requestedBags} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Quantity value={row.contractedBags} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Quantity value={row.contractedAcres} />
                      </TableCell>
                      <TableCell>
                        <SeedContractStatusBadge status={row.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableFooter>
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={2}>Total</TableCell>
                    <TableCell className="text-right">
                      <Quantity value={requestedBags} />
                    </TableCell>
                    <TableCell />
                    <TableCell />
                    <TableCell />
                  </TableRow>
                </TableFooter>
              </Table>
            </div>
            <ItemGroup className="md:hidden">
              {rows.map((row) => (
                <Item key={row.id} variant="outline" size="sm" className="items-start">
                  <ItemHeader className="gap-3">
                    <ItemTitle>{row.farmerName}</ItemTitle>
                    <SeedContractStatusBadge status={row.status} />
                  </ItemHeader>
                  <ItemContent>
                    <ItemDescription>
                      {[row.stationName, row.familyName, row.varietyName]
                        .filter(Boolean)
                        .join(' · ')}
                    </ItemDescription>
                    <Detail label="Requested bags" value={row.requestedBags} />
                    <Detail label="Contracted bags" value={row.contractedBags} />
                    <Detail label="Contracted acres" value={row.contractedAcres} />
                  </ItemContent>
                </Item>
              ))}
              <Item variant="outline" size="sm">
                <ItemContent>
                  <ItemTitle>Total</ItemTitle>
                  <ItemDescription>
                    <span className="tabular-nums">{requestedBags ?? 0}</span> bags
                  </ItemDescription>
                </ItemContent>
              </Item>
            </ItemGroup>
          </>
        )}
      </PageCardContent>
    </PageCard>
  );
}
