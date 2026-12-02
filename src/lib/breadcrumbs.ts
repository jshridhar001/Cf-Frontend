export type BreadcrumbSegment = {
  label: string;
  href: string;
  isCurrent: boolean;
};

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  master: 'Master',
  farmers: 'Farmers',
  addresses: 'Addresses',
  varieties: 'Varieties',
  facilities: 'Facilities',
  'seed-sizes': 'Seed Sizes',
  generations: 'Generations',
  'tuber-sizes': 'Tuber Sizes',
  'access-control': 'Access Control',
  users: 'Users',
  permissions: 'Permissions',
  sessions: 'Sessions',
  'seed-contracts': 'Seed Contracts',
  seed_contracts: 'Seed Contracts',
  'seed-requisitions': 'Seed Requisitions',
  seed_requisitions: 'Seed Requisitions',
  'seed-dispatches': 'Seed Dispatches',
  seed_dispatches: 'Seed Dispatches',
  'field-operations': 'Field Operations',
  field_operations: 'Field Operations',
  'cold-storage': 'Cold Storage',
  cold_storage: 'Cold Storage',
  'transfer-stock': 'Transfer Stock',
  transfer_stock: 'Transfer Stock',
};

function formatSegmentLabel(segment: string): string {
  const decoded = decodeURIComponent(segment);
  const key = decoded.toLowerCase();
  if (key in SEGMENT_LABELS) {
    return SEGMENT_LABELS[key];
  }

  return decoded
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function buildBreadcrumbs(pathname: string): BreadcrumbSegment[] {
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0) {
    return [{ label: 'Dashboard', href: '/dashboard', isCurrent: true }];
  }

  return segments.map((segment, index) => ({
    label: formatSegmentLabel(segment),
    href: `/${segments.slice(0, index + 1).join('/')}`,
    isCurrent: index === segments.length - 1,
  }));
}
