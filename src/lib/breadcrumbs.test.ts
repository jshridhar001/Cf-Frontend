import { describe, expect, it } from 'vitest';
import { buildBreadcrumbs } from './breadcrumbs';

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
