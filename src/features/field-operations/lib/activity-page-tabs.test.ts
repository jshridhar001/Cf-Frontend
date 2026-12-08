import { describe, expect, it } from 'vitest';
import { visibleActivityTabsForRole } from '@/features/field-operations/lib/activity-page-tabs';

const tabs = [
  { label: 'Overview', value: 'overview', to: '/field_operations/plantation' },
  { label: 'Data entries', value: 'data-entries', to: '/field_operations/plantation/data-entries' },
  { label: 'Report', value: 'report', to: '/field_operations/plantation/report' },
] as const;

describe('visibleActivityTabsForRole', () => {
  it('keeps only data-entries for field officers', () => {
    expect(visibleActivityTabsForRole(tabs, true).map((tab) => tab.value)).toEqual([
      'data-entries',
    ]);
  });

  it('keeps all tabs for head office', () => {
    expect(visibleActivityTabsForRole(tabs, false).map((tab) => tab.value)).toEqual([
      'overview',
      'data-entries',
      'report',
    ]);
  });
});
