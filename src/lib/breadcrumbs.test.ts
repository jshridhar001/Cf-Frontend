import { describe, expect, it } from 'vitest';
import { buildBreadcrumbs, fieldOfficerMonitorOfficerId } from './breadcrumbs';

describe('buildBreadcrumbs', () => {
  it('returns Dashboard for root or /dashboard', () => {
    expect(buildBreadcrumbs('/')).toEqual([
      { label: 'Dashboard', href: '/dashboard', isCurrent: true },
    ]);
    expect(buildBreadcrumbs('/dashboard')).toEqual([
      { label: 'Dashboard', href: '/dashboard', isCurrent: true },
    ]);
  });

  it('prefixes module routes with a link back to Dashboard', () => {
    expect(buildBreadcrumbs('/seed_contract')).toEqual([
      { label: 'Dashboard', href: '/dashboard', isCurrent: false },
      { label: 'Seed Contract', href: '/seed_contract', isCurrent: true },
    ]);

    expect(buildBreadcrumbs('/field_operations/plantations')).toEqual([
      { label: 'Dashboard', href: '/dashboard', isCurrent: false },
      { label: 'Field Operations', href: '/field_operations', isCurrent: false },
      { label: 'Plantations', href: '/field_operations/plantations', isCurrent: true },
    ]);

    expect(buildBreadcrumbs('/master/seed-sizes')).toEqual([
      { label: 'Dashboard', href: '/dashboard', isCurrent: false },
      { label: 'Master', href: '/master', isCurrent: false },
      { label: 'Seed Sizes', href: '/master/seed-sizes', isCurrent: true },
    ]);
  });

  it('title-cases unknown hyphen or underscore segments', () => {
    expect(buildBreadcrumbs('/field_operations/crop_inspections/summary-view')).toEqual([
      { label: 'Dashboard', href: '/dashboard', isCurrent: false },
      { label: 'Field Operations', href: '/field_operations', isCurrent: false },
      { label: 'Crop Inspections', href: '/field_operations/crop_inspections', isCurrent: false },
      {
        label: 'Summary View',
        href: '/field_operations/crop_inspections/summary-view',
        isCurrent: true,
      },
    ]);
  });
});

describe('buildBreadcrumbs ids', () => {
  it('labels id segments instead of showing raw ids', () => {
    const id = '3f2b8c1e-5a7d-4e1f-9b6a-0c2d4e6f8a10';
    expect(buildBreadcrumbs(`/farmers/${id}/seed-and-fields`).map((crumb) => crumb.label)).toEqual([
      'Dashboard',
      'Farmers',
      'Profile',
      'Seed & Fields',
    ]);
    expect(buildBreadcrumbs(`/master/facilities/${id}`).map((crumb) => crumb.label)).toEqual([
      'Dashboard',
      'Master',
      'Facilities',
      'Details',
    ]);
  });

  it('skips the officers segment under task_manager', () => {
    expect(
      buildBreadcrumbs('/task_manager/officers/3f1c2a40-7b6e-4d11-9a2e-1c8b0d4e6f21').map(
        (crumb) => crumb.label,
      ),
    ).toEqual(['Dashboard', 'Task Manager', 'Details']);
  });

  it('labels field officer monitor ids as Officer, or the provided name', () => {
    const officerId = 'OjVmKeC9BWLnxpWIPcSAm6Qy9YFRZ5Tw';
    expect(
      buildBreadcrumbs(`/field_officer_monitor/${officerId}/overview`).map((crumb) => crumb.label),
    ).toEqual(['Dashboard', 'Field Officer Monitor', 'Officer', 'Overview']);

    expect(
      buildBreadcrumbs(`/field_officer_monitor/${officerId}/overview`, {
        segmentLabels: { [officerId]: 'Rahul Sharma' },
      }).map((crumb) => crumb.label),
    ).toEqual(['Dashboard', 'Field Officer Monitor', 'Rahul Sharma', 'Overview']);
  });
});

describe('fieldOfficerMonitorOfficerId', () => {
  it('returns the officer id from monitor detail paths', () => {
    expect(fieldOfficerMonitorOfficerId('/field_officer_monitor')).toBeNull();
    expect(
      fieldOfficerMonitorOfficerId(
        '/field_officer_monitor/OjVmKeC9BWLnxpWIPcSAm6Qy9YFRZ5Tw/overview',
      ),
    ).toBe('OjVmKeC9BWLnxpWIPcSAm6Qy9YFRZ5Tw');
  });
});
