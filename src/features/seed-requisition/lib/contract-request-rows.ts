import type { SeedContract, SeedContractRequisition } from '@/features/seed-contract/types';

export const NOT_REQUESTED_STATUS = 'NOT_REQUESTED';

export type ContractRequestRow = {
  id: string;
  contract: SeedContract;
  requisition: SeedContractRequisition | null;
};

export function contractRequestRows(contracts: SeedContract[]): ContractRequestRow[] {
  return contracts.flatMap((contract): ContractRequestRow[] => {
    if (contract.requisitions.length === 0) {
      return [{ id: contract.id, contract, requisition: null }];
    }

    return contract.requisitions.map((requisition) => ({
      id: requisition.id,
      contract,
      requisition,
    }));
  });
}

export function requestRowStatus(row: ContractRequestRow) {
  return row.requisition?.status ?? NOT_REQUESTED_STATUS;
}

export function sumRequestRowBags(rows: ContractRequestRow[]) {
  return rows.reduce((total, row) => total + (row.requisition?.bags ?? 0), 0);
}

export function sumRequestRowAcres(rows: ContractRequestRow[]) {
  const cents = rows.reduce((total, row) => {
    const acres = row.requisition?.acres;
    if (acres == null) return total;
    const value = Number(acres);
    if (!Number.isFinite(value)) return total;
    return total + Math.round(value * 100);
  }, 0);

  return (cents / 100).toFixed(2);
}
