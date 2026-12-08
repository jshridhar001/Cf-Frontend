import { describe, expect, it } from 'vitest';
import { dashboardModulesForRole } from '@/features/dashboard/lib/modules';

describe('dashboardModulesForRole', () => {
  it('returns FO modules with relabeled titles', () => {
    const modules = dashboardModulesForRole('FIELD_OFFICER');
    expect(modules.map((module) => module.id)).toEqual([
      'farmers',
      'field-officer-attendance',
      'task-manager',
    ]);
    expect(modules.find((module) => module.id === 'farmers')?.title).toBe('All Farmers List');
    expect(modules.find((module) => module.id === 'field-officer-attendance')?.title).toBe(
      'My Attendance',
    );
    expect(modules.find((module) => module.id === 'task-manager')?.title).toBe('My Tasks');
  });

  it('excludes admin-only modules for field officers', () => {
    const ids = new Set(dashboardModulesForRole('FIELD_OFFICER').map((module) => module.id));
    expect(ids.has('field-officer-monitor')).toBe(false);
    expect(ids.has('field-operations')).toBe(false);
    expect(ids.has('seed-contract')).toBe(false);
    expect(ids.has('cold-storage')).toBe(false);
  });

  it('includes head-office modules without attendance', () => {
    const modules = dashboardModulesForRole('PROGRAMME_MANAGER');
    const ids = modules.map((module) => module.id);
    expect(ids).toContain('field-officer-monitor');
    expect(ids).toContain('field-operations');
    expect(ids).not.toContain('field-officer-attendance');
  });
});
