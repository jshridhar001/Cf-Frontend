import { createColumnHelper, type SortingState, useTable } from '@tanstack/react-table';
import { SearchIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageCard, PageCardContent, PageCardHeader } from '@/components/page-card';
import { CardDescription, CardTitle } from '@/components/ui/card';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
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
import { Num, StatusBadge, Text } from '@/features/cf-report/components/cf-cells';
import { formatTotal, sumSummaries } from '@/features/cf-report/lib/format-cf-report';
import type { CfFarmerEntry } from '@/features/cf-report/types';
import {
  ariaSortValue,
  MasterTableSortHeader,
} from '@/features/master/components/master-table-sort-header';
import {
  type MasterTableFeatures,
  masterTableFeatures,
} from '@/features/master/lib/master-table-features';

const columnHelper = createColumnHelper<MasterTableFeatures, CfFarmerEntry>();

const RIGHT_ALIGNED = new Set([
  'contracts',
  'contractedBags',
  'contractedAcres',
  'requisitionedBags',
  'dispatchedBags',
  'remainingBags',
  'remainingAcres',
  'remainingToRequestBags',
  'remainingToRequestAcres',
  'totalFields',
  'totalAcres',
  'totalAcresPlanted',
]);

function numeric(value: number | string | null) {
  if (value == null || value === '') return Number.NEGATIVE_INFINITY;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : Number.NEGATIVE_INFINITY;
}

const columns = columnHelper.columns([
  columnHelper.accessor((row) => row.farmer.name, {
    id: 'farmer',
    header: 'Farmer',
    sortFn: 'text',
    cell: ({ row }) => <span className="font-medium">{row.original.farmer.name}</span>,
  }),
  columnHelper.accessor((row) => row.farmer.accountNumber, {
    id: 'accountNumber',
    header: 'Account no.',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <Text value={row.original.farmer.accountNumber} />,
  }),
  columnHelper.accessor((row) => row.farmer.station.name, {
    id: 'station',
    header: 'Station',
    sortFn: 'text',
    cell: ({ row }) => <Text value={row.original.farmer.station.name} />,
  }),
  columnHelper.accessor((row) => row.farmer.status, {
    id: 'status',
    header: 'Status',
    sortFn: 'text',
    cell: ({ row }) => <StatusBadge status={row.original.farmer.status} />,
  }),
  columnHelper.accessor((row) => row.summary.contracts, {
    id: 'contracts',
    header: 'Contracts',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <Num value={row.original.summary.contracts} />,
  }),
  columnHelper.accessor((row) => numeric(row.summary.contractedBags), {
    id: 'contractedBags',
    header: 'Contracted bags',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <Num value={row.original.summary.contractedBags} />,
  }),
  columnHelper.accessor((row) => numeric(row.summary.contractedAcres), {
    id: 'contractedAcres',
    header: 'Contracted acres',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <Num value={row.original.summary.contractedAcres} />,
  }),
  columnHelper.accessor((row) => numeric(row.summary.requisitionedBags), {
    id: 'requisitionedBags',
    header: 'Requisitioned bags',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <Num value={row.original.summary.requisitionedBags} />,
  }),
  columnHelper.accessor((row) => numeric(row.summary.dispatchedBags), {
    id: 'dispatchedBags',
    header: 'Dispatched bags',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <Num value={row.original.summary.dispatchedBags} />,
  }),
  columnHelper.accessor((row) => numeric(row.summary.remainingBags), {
    id: 'remainingBags',
    header: 'Remaining to dispatch bags',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <Num value={row.original.summary.remainingBags} />,
  }),
  columnHelper.accessor((row) => numeric(row.summary.remainingAcres), {
    id: 'remainingAcres',
    header: 'Remaining to dispatch acres',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <Num value={row.original.summary.remainingAcres} />,
  }),
  columnHelper.accessor((row) => numeric(row.summary.remainingToRequestBags), {
    id: 'remainingToRequestBags',
    header: 'Remaining to request bags',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <Num value={row.original.summary.remainingToRequestBags} />,
  }),
  columnHelper.accessor((row) => numeric(row.summary.remainingToRequestAcres), {
    id: 'remainingToRequestAcres',
    header: 'Remaining to request acres',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <Num value={row.original.summary.remainingToRequestAcres} />,
  }),
  columnHelper.accessor((row) => row.summary.totalFields, {
    id: 'totalFields',
    header: 'Fields',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <Num value={row.original.summary.totalFields} />,
  }),
  columnHelper.accessor((row) => numeric(row.summary.totalAcres), {
    id: 'totalAcres',
    header: 'Field acres',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <Num value={row.original.summary.totalAcres} />,
  }),
  columnHelper.accessor((row) => numeric(row.summary.totalAcresPlanted), {
    id: 'totalAcresPlanted',
    header: 'Acres planted',
    sortFn: 'alphanumeric',
    cell: ({ row }) => <Num value={row.original.summary.totalAcresPlanted} />,
  }),
]);

function matchesSearch(entry: CfFarmerEntry, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [entry.farmer.name, entry.farmer.accountNumber, entry.farmer.mobileNumber]
    .join(' ')
    .toLowerCase()
    .includes(needle);
}

export function FarmerSummaryTable({ farmers }: { farmers: CfFarmerEntry[] }) {
  const [search, setSearch] = useState('');
  const [sorting, setSorting] = useState<SortingState>([]);

  const data = useMemo(
    () => farmers.filter((entry) => matchesSearch(entry, search)),
    [farmers, search],
  );
  const totals = useMemo(() => sumSummaries(data), [data]);

  const table = useTable({
    features: masterTableFeatures,
    data,
    columns,
    onSortingChange: setSorting,
    state: { sorting },
  });
  const rows = table.getRowModel().rows;

  return (
    <PageCard>
      <PageCardHeader>
        <CardTitle>Farmer summary</CardTitle>
        <CardDescription className="hidden sm:block">
          Contracted, requisitioned, dispatched, remaining, and planted totals for each farmer.
        </CardDescription>
      </PageCardHeader>
      <PageCardContent className="flex flex-col gap-3 sm:gap-4">
        <InputGroup className="w-full sm:max-w-xs">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Filter farmers or account number…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>

        <div className="hidden overflow-hidden rounded-2xl border md:block">
          <Table>
            <TableHeader className="bg-muted">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="hover:bg-transparent">
                  {headerGroup.headers.map((header) => {
                    const sorted = header.column.getIsSorted();
                    const align = RIGHT_ALIGNED.has(header.column.id) ? 'right' : 'left';

                    return (
                      <TableHead
                        key={header.id}
                        className={align === 'right' ? 'text-right' : undefined}
                        aria-sort={header.column.getCanSort() ? ariaSortValue(sorted) : undefined}
                      >
                        <div className={align === 'right' ? 'flex justify-end' : undefined}>
                          <MasterTableSortHeader
                            canSort={header.column.getCanSort()}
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
                rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getAllCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={RIGHT_ALIGNED.has(cell.column.id) ? 'text-right' : undefined}
                      >
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={table.getAllLeafColumns().length}
                    className="h-24 text-center"
                  >
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            {rows.length ? (
              <TableFooter>
                <TableRow className="hover:bg-transparent">
                  {table.getAllLeafColumns().map((column, index) => {
                    const footer: Record<string, string> = {
                      contracts: formatTotal(data.reduce((n, e) => n + e.summary.contracts, 0)),
                      contractedBags: formatTotal(totals.contractedBags),
                      contractedAcres: formatTotal(totals.contractedAcres),
                      requisitionedBags: formatTotal(totals.requisitionedBags),
                      dispatchedBags: formatTotal(totals.dispatchedBags),
                      remainingBags: formatTotal(totals.remainingBags),
                      remainingAcres: formatTotal(totals.remainingAcres),
                      remainingToRequestBags: formatTotal(totals.remainingToRequestBags),
                      remainingToRequestAcres: formatTotal(totals.remainingToRequestAcres),
                      totalFields: formatTotal(data.reduce((n, e) => n + e.summary.totalFields, 0)),
                      totalAcres: formatTotal(totals.totalAcres),
                      totalAcresPlanted: formatTotal(totals.totalAcresPlanted),
                    };

                    return (
                      <TableCell
                        key={column.id}
                        className={RIGHT_ALIGNED.has(column.id) ? 'text-right' : undefined}
                      >
                        {column.id in footer ? (
                          <span className="tabular-nums">{footer[column.id]}</span>
                        ) : index === 0 ? (
                          'Total'
                        ) : null}
                      </TableCell>
                    );
                  })}
                </TableRow>
              </TableFooter>
            ) : null}
          </Table>
        </div>

        <ItemGroup className="md:hidden">
          {rows.length ? (
            rows.map((row) => {
              const { farmer, summary } = row.original;
              const details = [
                ['Contracts', summary.contracts],
                ['Contracted bags', summary.contractedBags],
                ['Contracted acres', summary.contractedAcres],
                ['Requisitioned bags', summary.requisitionedBags],
                ['Dispatched bags', summary.dispatchedBags],
                ['Remaining to dispatch bags', summary.remainingBags],
                ['Remaining to dispatch acres', summary.remainingAcres],
                ['Remaining to request bags', summary.remainingToRequestBags],
                ['Remaining to request acres', summary.remainingToRequestAcres],
                ['Fields', summary.totalFields],
                ['Field acres', summary.totalAcres],
                ['Acres planted', summary.totalAcresPlanted],
              ] as const;

              return (
                <Item key={row.id} variant="outline" size="sm" className="items-start">
                  <ItemHeader className="gap-3">
                    <ItemContent className="min-w-0">
                      <ItemTitle>{farmer.name}</ItemTitle>
                      <ItemDescription>
                        {farmer.accountNumber} · {farmer.station.name}
                      </ItemDescription>
                    </ItemContent>
                    <StatusBadge status={farmer.status} />
                  </ItemHeader>
                  <ItemContent>
                    <div className="grid w-full grid-cols-2 gap-x-3 gap-y-2 text-sm">
                      {details.map(([label, value]) => (
                        <div key={label} className="flex flex-col gap-0.5">
                          <span className="text-muted-foreground">{label}</span>
                          <Num value={value} />
                        </div>
                      ))}
                    </div>
                  </ItemContent>
                </Item>
              );
            })
          ) : (
            <div className="rounded-2xl border px-3 py-8 text-center text-sm text-muted-foreground">
              No results.
            </div>
          )}
        </ItemGroup>
      </PageCardContent>
    </PageCard>
  );
}
