import { CheckCircle2, Clock, Sprout, Truck, XCircle } from 'lucide-react';
import type { SummaryCardConfig } from '@/features/farmers/profile/components/profile-primitives';
import { formatAcres, formatBags } from '@/features/farmers/profile/lib/profile-stats';

export type ApprovalStatusKey = 'total' | 'PENDING' | 'APPROVED' | 'REJECTED';

type StatusEntry = {
  status: string;
  bags: number;
  acresCents: number;
};

const APPROVAL_STYLES: Record<
  ApprovalStatusKey,
  Pick<
    SummaryCardConfig<ApprovalStatusKey>,
    'label' | 'icon' | 'iconClass' | 'ringClass' | 'selectedClass'
  >
> = {
  total: {
    label: 'Total',
    icon: Sprout,
    iconClass: 'bg-muted text-muted-foreground',
    ringClass: 'ring-border/80',
    selectedClass: 'bg-muted/40 ring-foreground/20',
  },
  PENDING: {
    label: 'Pending',
    icon: Clock,
    iconClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    ringClass: 'ring-amber-500/25',
    selectedClass: 'bg-amber-500/5 ring-amber-500/50',
  },
  APPROVED: {
    label: 'Approved',
    icon: CheckCircle2,
    iconClass: 'bg-primary/10 text-primary',
    ringClass: 'ring-primary/25',
    selectedClass: 'bg-primary/5 ring-primary/50',
  },
  REJECTED: {
    label: 'Rejected',
    icon: XCircle,
    iconClass: 'bg-destructive/10 text-destructive',
    ringClass: 'ring-destructive/25',
    selectedClass: 'bg-destructive/5 ring-destructive/50',
  },
};

const APPROVAL_ORDER: ApprovalStatusKey[] = ['total', 'PENDING', 'APPROVED', 'REJECTED'];

export function acresToCents(value: string | number | null | undefined) {
  if (value == null) return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) : 0;
}

/** Total / Pending / Approved / Rejected cards, as on the legacy overview pages. */
export function buildApprovalCards(entries: StatusEntry[]): SummaryCardConfig<ApprovalStatusKey>[] {
  return APPROVAL_ORDER.map((key) => {
    const matching = key === 'total' ? entries : entries.filter((entry) => entry.status === key);
    const bags = matching.reduce((total, entry) => total + entry.bags, 0);
    const cents = matching.reduce((total, entry) => total + entry.acresCents, 0);
    return {
      key,
      ...APPROVAL_STYLES[key],
      count: matching.length,
      metrics: [
        { label: 'Acres', value: formatAcres(cents / 100) },
        { label: 'Seed bags', value: formatBags(bags) },
      ],
    };
  });
}

export type DispatchStatusKey = 'total' | 'IN_TRANSIT' | 'DELIVERED';

export function buildDispatchCards(
  entries: { status: string; bags: number; stops: number }[],
): SummaryCardConfig<DispatchStatusKey>[] {
  const styles: Record<
    DispatchStatusKey,
    Pick<
      SummaryCardConfig<DispatchStatusKey>,
      'label' | 'icon' | 'iconClass' | 'ringClass' | 'selectedClass'
    >
  > = {
    total: APPROVAL_STYLES.total,
    IN_TRANSIT: {
      label: 'In Transit',
      icon: Truck,
      iconClass: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
      ringClass: 'ring-sky-500/25',
      selectedClass: 'bg-sky-500/5 ring-sky-500/50',
    },
    DELIVERED: {
      label: 'Delivered',
      icon: CheckCircle2,
      iconClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      ringClass: 'ring-emerald-500/25',
      selectedClass: 'bg-emerald-500/5 ring-emerald-500/50',
    },
  };
  return (['total', 'IN_TRANSIT', 'DELIVERED'] as const).map((key) => {
    const matching = key === 'total' ? entries : entries.filter((entry) => entry.status === key);
    return {
      key,
      ...styles[key],
      count: matching.length,
      metrics: [
        { label: 'Seed bags', value: formatBags(matching.reduce((t, e) => t + e.bags, 0)) },
        { label: 'Stops', value: String(matching.reduce((t, e) => t + e.stops, 0)) },
      ],
    };
  });
}
