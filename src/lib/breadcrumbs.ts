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
  'seed-contract': 'Seed Contract',
  seed_contract: 'Seed Contract',
  'seed-requisition': 'Seed Requisition',
  seed_requisition: 'Seed Requisition',
  'seed-dispatch': 'Seed Dispatch',
  seed_dispatch: 'Seed Dispatch',
  'field-operations': 'Field Operations',
  field_operations: 'Field Operations',
  'cold-storage': 'Cold Storage',
  cold_storage: 'Cold Storage',
  cf_report: 'CF Report',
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

const DASHBOARD_CRUMB: BreadcrumbSegment = {
  label: 'Dashboard',
  href: '/dashboard',
  isCurrent: false,
};

export function buildBreadcrumbs(pathname: string): BreadcrumbSegment[] {
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0 || (segments.length === 1 && segments[0] === 'dashboard')) {
    return [{ ...DASHBOARD_CRUMB, isCurrent: true }];
  }

  const crumbs = segments.map((segment, index) => ({
    label: formatSegmentLabel(segment),
    href: `/${segments.slice(0, index + 1).join('/')}`,
    isCurrent: index === segments.length - 1,
  }));

  if (segments[0] === 'dashboard') {
    return crumbs;
  }

  return [DASHBOARD_CRUMB, ...crumbs];
}
