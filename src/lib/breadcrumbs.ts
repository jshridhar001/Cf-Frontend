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
  'task-schedule': 'Task Schedule',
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
  'awaiting-dispatch': 'Awaiting Dispatch',
  awaiting_dispatch: 'Awaiting Dispatch',
  'field-operations': 'Field Operations',
  field_operations: 'Field Operations',
  'cold-storage': 'Cold Storage',
  cold_storage: 'Cold Storage',
  cf_report: 'CF Report',
  field_activity_daily_report: 'Field Activity Daily Report',
  'field-activity-daily-report': 'Field Activity Daily Report',
  'task-manager': 'Task Manager',
  task_manager: 'Task Manager',
  'field-officer-monitor': 'Field Officer Monitor',
  field_officer_monitor: 'Field Officer Monitor',
  'field-officer-attendance': 'My Attendance',
  field_officer_attendance: 'My Attendance',
  overview: 'Overview',
  attendance: 'Attendance',
  activity: 'Activity',
  tasks: 'Tasks',
  'seed-and-fields': 'Seed & Fields',
  families: 'Families',
  'transfer-stock': 'Transfer Stock',
  transfer_stock: 'Transfer Stock',
};

const NON_NAVIGABLE_SEGMENTS = new Set(['officers']);

const ID_SEGMENT = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\d+)$/i;

const FIELD_OFFICER_MONITOR_SEGMENTS = new Set(['field_officer_monitor', 'field-officer-monitor']);

export type BreadcrumbOptions = {
  /** Map path segment values (e.g. officer ids) to display labels. */
  segmentLabels?: Record<string, string>;
};

function formatSegmentLabel(
  segment: string,
  previous: string | undefined,
  options?: BreadcrumbOptions,
): string {
  const decoded = decodeURIComponent(segment);

  if (previous && FIELD_OFFICER_MONITOR_SEGMENTS.has(previous)) {
    return options?.segmentLabels?.[decoded] ?? 'Officer';
  }

  if (options?.segmentLabels?.[decoded]) {
    return options.segmentLabels[decoded];
  }

  if (ID_SEGMENT.test(decoded)) {
    if (previous === 'farmers' || previous === 'families') return 'Profile';
    return 'Details';
  }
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

export function buildBreadcrumbs(
  pathname: string,
  options?: BreadcrumbOptions,
): BreadcrumbSegment[] {
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0 || (segments.length === 1 && segments[0] === 'dashboard')) {
    return [{ ...DASHBOARD_CRUMB, isCurrent: true }];
  }

  const crumbs = segments
    .map((segment, index) => ({
      label: formatSegmentLabel(segment, segments[index - 1], options),
      href: `/${segments.slice(0, index + 1).join('/')}`,
      isCurrent: index === segments.length - 1,
      segment,
    }))
    // /task_manager/officers has no page of its own, so it is not a useful crumb.
    .filter(({ segment, isCurrent }) => isCurrent || !NON_NAVIGABLE_SEGMENTS.has(segment))
    .map(({ label, href, isCurrent }) => ({ label, href, isCurrent }));

  if (segments[0] === 'dashboard') {
    return crumbs;
  }

  return [DASHBOARD_CRUMB, ...crumbs];
}

/** Officer id from `/field_officer_monitor/:officerId/...`, or null on the roster. */
export function fieldOfficerMonitorOfficerId(pathname: string): string | null {
  const segments = pathname.split('/').filter(Boolean);
  if (segments[0] !== 'field_officer_monitor' && segments[0] !== 'field-officer-monitor') {
    return null;
  }
  const candidate = segments[1];
  if (!candidate) return null;
  if (candidate in SEGMENT_LABELS) return null;
  return decodeURIComponent(candidate);
}
