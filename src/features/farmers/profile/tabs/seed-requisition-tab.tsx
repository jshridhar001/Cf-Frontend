import { ClipboardList } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageCard } from '@/components/page-card';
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
  FarmerLink,
  FilterChips,
  InlineStat,
  SummaryStrip,
  TabEmpty,
  TabError,
  TabSkeleton,
} from '@/features/farmers/profile/components/profile-primitives';
import { formatAcres, formatBags } from '@/features/farmers/profile/lib/profile-stats';
import { type TabProps, useTabScope } from '@/features/farmers/profile/tabs/use-tab-scope';
import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import {
  RequestStatusBadge,
  RequisitionRemarks,
} from '@/features/seed-requisition/components/data-entries/requisition-cells';
import {
  type ContractRequestRow,
  contractRequestRows,
  NOT_REQUESTED_STATUS,
  requestRowStatus,
  sumRequestRowAcres,
  sumRequestRowBags,
} from '@/features/seed-requisition/lib/contract-request-rows';
import { getApiErrorMessage } from '@/lib/api-client';

type StatusFilter = 'all' | 'PENDING' | 'APPROVED' | 'REJECTED' | typeof NOT_REQUESTED_STATUS;

const FILTER_LABELS: Record<StatusFilter, string> = {
  all: 'All',
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  [NOT_REQUESTED_STATUS]: 'Not requested',
};

function sortRows(rows: ContractRequestRow[]) {
  return [...rows].sort((a, b) => {
    const left = a.requisition?.deliveryDate ?? '';
    const right = b.requisition?.deliveryDate ?? '';
    if (left === right) return b.contract.contractDate.localeCompare(a.contract.contractDate);
    if (!left) return 1;
    if (!right) return -1;
    return right.localeCompare(left);
  });
}

function bagsLabel(row: ContractRequestRow) {
  return row.requisition?.bags != null ? formatBags(row.requisition.bags) : '—';
}

function acresLabel(row: ContractRequestRow) {
  return row.requisition?.acres != null ? formatAcres(row.requisition.acres) : '—';
}

function RequisitionCard({ row, showFarmer }: { row: ContractRequestRow; showFarmer: boolean }) {
  const { contract, requisition } = row;
  return (
    <li className="flex flex-col gap-3 rounded-2xl border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-medium">{contract.variety.name}</p>
          <p className="text-xs text-muted-foreground">
            {contract.expectedSize?.name ?? 'No size set'}
          </p>
        </div>
        <RequestStatusBadge status={requestRowStatus(row)} />
      </div>
      {showFarmer ? <FarmerLink id={contract.farmer.id} name={contract.farmer.name} /> : null}
      <dl className="grid grid-cols-3 gap-3">
        <InlineStat
          label="Delivery"
          value={formatContractDate(requisition?.deliveryDate ?? null) ?? '—'}
        />
        <InlineStat label="Bags" value={bagsLabel(row)} />
        <InlineStat label="Acres" value={acresLabel(row)} />
      </dl>
      {requisition?.rejectionRemarks || contract.remarks ? (
        <RequisitionRemarks
          contractRemarks={contract.remarks}
          rejectionRemarks={requisition?.rejectionRemarks ?? null}
        />
      ) : null}
    </li>
  );
}

export function SeedRequisitionTab(props: TabProps) {
  const { contracts, contractsQuery, isScopePending, showFarmer } = useTabScope(props);
  const [filter, setFilter] = useState<StatusFilter>('all');

  const rows = useMemo(() => sortRows(contractRequestRows(contracts)), [contracts]);
  const counts = useMemo(() => {
    const result: Record<StatusFilter, number> = {
      all: rows.length,
      PENDING: 0,
      APPROVED: 0,
      REJECTED: 0,
      [NOT_REQUESTED_STATUS]: 0,
    };
    for (const row of rows) result[requestRowStatus(row)] += 1;
    return result;
  }, [rows]);
  const visible = useMemo(
    () => (filter === 'all' ? rows : rows.filter((row) => requestRowStatus(row) === filter)),
    [rows, filter],
  );

  if (contractsQuery.isPending || isScopePending) return <TabSkeleton />;
  if (contractsQuery.isError) {
    return (
      <TabError
        message={getApiErrorMessage(contractsQuery.error, 'Failed to load seed requisitions.')}
        onRetry={() => void contractsQuery.refetch()}
      />
    );
  }
  if (rows.length === 0) {
    return (
      <TabEmpty
        icon={ClipboardList}
        title="No seed requisitions"
        description="Requisitions appear here once a seed contract exists and seed is requested."
      />
    );
  }

  const options = (Object.keys(FILTER_LABELS) as StatusFilter[])
    .filter((value) => value === 'all' || value === filter || counts[value] > 0)
    .map((value) => ({ value, label: FILTER_LABELS[value], count: counts[value] }));

  return (
    <div className="flex flex-col gap-4">
      <SummaryStrip>
        <InlineStat label="Requisitions" value={counts.all - counts[NOT_REQUESTED_STATUS]} />
        <InlineStat label="Requested bags" value={formatBags(sumRequestRowBags(rows))} />
        <InlineStat label="Requested acres" value={formatAcres(sumRequestRowAcres(rows))} />
        <InlineStat label="Pending" value={counts.PENDING} />
      </SummaryStrip>

      <FilterChips label="Filter by status" value={filter} onChange={setFilter} options={options} />

      {visible.length === 0 ? (
        <TabEmpty
          icon={ClipboardList}
          title="Nothing matches this filter"
          description="Try a different status."
        />
      ) : (
        <>
          <ul className="flex flex-col gap-3 md:hidden">
            {visible.map((row) => (
              <RequisitionCard key={row.id} row={row} showFarmer={showFarmer} />
            ))}
          </ul>

          <PageCard className="hidden gap-0 overflow-hidden py-0 sm:py-0 md:flex">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  {showFarmer ? <TableHead>Farmer</TableHead> : null}
                  <TableHead>Variety</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Delivery date</TableHead>
                  <TableHead className="text-right">Bags</TableHead>
                  <TableHead className="text-right">Acres</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Remarks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((row) => (
                  <TableRow key={row.id}>
                    {showFarmer ? (
                      <TableCell>
                        <FarmerLink id={row.contract.farmer.id} name={row.contract.farmer.name} />
                      </TableCell>
                    ) : null}
                    <TableCell className="font-medium">{row.contract.variety.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.contract.expectedSize?.name ?? '—'}
                    </TableCell>
                    <TableCell>
                      {formatContractDate(row.requisition?.deliveryDate ?? null) ?? (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{bagsLabel(row)}</TableCell>
                    <TableCell className="text-right tabular-nums">{acresLabel(row)}</TableCell>
                    <TableCell>
                      <RequestStatusBadge status={requestRowStatus(row)} />
                    </TableCell>
                    <TableCell className="max-w-64 whitespace-normal">
                      <RequisitionRemarks
                        contractRemarks={row.contract.remarks}
                        rejectionRemarks={row.requisition?.rejectionRemarks ?? null}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={showFarmer ? 4 : 3}>Total</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatBags(sumRequestRowBags(visible))}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatAcres(sumRequestRowAcres(visible))}
                  </TableCell>
                  <TableCell colSpan={2} />
                </TableRow>
              </TableFooter>
            </Table>
          </PageCard>
        </>
      )}
    </div>
  );
}
