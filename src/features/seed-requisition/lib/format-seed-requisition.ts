import { formatContractDate } from '@/features/seed-contract/lib/format-seed-contract';
import type { SeedRequisition, SeedRequisitionContract } from '@/features/seed-requisition/types';

export function formatRequisitionQuantity(requisition: Pick<SeedRequisition, 'acres' | 'bags'>) {
  if (requisition.bags != null) return `${requisition.bags} bags`;
  if (requisition.acres != null) return `${requisition.acres} acres`;
  return null;
}

export function formatContractQuantity(
  contract: Pick<SeedRequisitionContract, 'requestedAcres' | 'requestedBags'>,
) {
  if (contract.requestedBags != null) return `${contract.requestedBags} bags`;
  if (contract.requestedAcres != null) return `${contract.requestedAcres} acres`;
  return null;
}

export function formatRequisitionDecision(
  requisition: Pick<SeedRequisition, 'status' | 'approvedAt' | 'rejectedAt'>,
) {
  if (requisition.status === 'APPROVED' && requisition.approvedAt) {
    return `Approved ${formatContractDate(requisition.approvedAt)}`;
  }
  if (requisition.status === 'REJECTED' && requisition.rejectedAt) {
    return `Rejected ${formatContractDate(requisition.rejectedAt)}`;
  }
  return null;
}
