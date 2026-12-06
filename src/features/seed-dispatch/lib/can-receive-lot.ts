import type { SeedDispatchStatus, SeedDispatchStop } from '@/features/seed-dispatch/types';

export function canReceiveLot(
  stop: SeedDispatchStop | null | undefined,
  dispatchStatus: SeedDispatchStatus,
) {
  return Boolean(stop && stop.status === 'PENDING' && dispatchStatus === 'IN_TRANSIT');
}
