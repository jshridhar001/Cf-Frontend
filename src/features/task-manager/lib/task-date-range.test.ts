import { describe, expect, it } from 'vitest';
import type { FieldTask } from '@/features/field-operations/field-task/types';
import {
  DEFAULT_TASK_DATE_RANGE,
  formatTaskDateRangeSummary,
  TASK_DATE_ACCESSORS,
} from '@/features/task-manager/lib/task-date-range';
import { toTaskListItem } from '@/features/task-manager/lib/task-view';
import { applyReportDateRange, type ReportDateRangeFilter } from '@/lib/report-date-range';

function task(overrides: Partial<FieldTask> = {}): FieldTask {
  return {
    id: 'task-1',
    fieldId: 'field-1',
    plantationId: 'plantation-1',
    assignedOfficerId: 'officer-1',
    activityType: 'ROUGING',
    status: 'PENDING',
    dueDate: '2026-11-05',
    name: 'Rouging',
    type: 'TASK',
    startDate: '2026-11-01',
    endDate: '2026-11-05',
    progress: 0,
    dependencies: null,
    project: null,
    completedRougingId: null,
    completedDehaulmingId: null,
    completedStripTestId: null,
    completedAt: null,
    createdAt: '2026-11-01T06:00:00.000Z',
    updatedAt: '2026-11-01T06:00:00.000Z',
    field: {
      id: 'field-1',
      name: 'North plot',
      acres: '2.500',
      farmerId: 'farmer-1',
      farmer: {
        id: 'farmer-1',
        name: 'Abhi Singh',
        station: { id: 'station-1', name: 'Banda' },
        family: null,
      },
    },
    plantation: { id: 'plantation-1', startDate: '2026-11-01', endDate: null },
    assignedOfficer: { id: 'officer-1', name: 'Anita Sharma', email: 'anita@example.com' },
    ...overrides,
  };
}

const items = [
  toTaskListItem(
    task({ id: 'a', dueDate: '2026-11-05', createdAt: '2026-10-01T06:00:00.000Z' }),
    '2026-11-01',
  ),
  toTaskListItem(
    task({ id: 'b', dueDate: '2026-11-10', createdAt: '2026-10-15T06:00:00.000Z' }),
    '2026-11-01',
  ),
  toTaskListItem(
    task({ id: 'c', dueDate: '2026-11-20', createdAt: '2026-11-02T06:00:00.000Z' }),
    '2026-11-01',
  ),
];

function filterIds(filter: ReportDateRangeFilter) {
  return applyReportDateRange(items, filter, TASK_DATE_ACCESSORS).map((item) => item.task.id);
}

describe('task date range', () => {
  it('defaults to due date with no range', () => {
    expect(DEFAULT_TASK_DATE_RANGE).toEqual({ dateBasis: 'activityDate' });
    expect(filterIds(DEFAULT_TASK_DATE_RANGE)).toEqual(['a', 'b', 'c']);
  });

  it('filters on due date with inclusive bounds', () => {
    expect(
      filterIds({ dateBasis: 'activityDate', startDate: '2026-11-05', endDate: '2026-11-10' }),
    ).toEqual(['a', 'b']);
  });

  it('filters on system entry date', () => {
    expect(
      filterIds({ dateBasis: 'createdAt', startDate: '2026-10-10', endDate: '2026-11-30' }),
    ).toEqual(['b', 'c']);
  });

  it('supports open-ended ranges', () => {
    expect(filterIds({ dateBasis: 'activityDate', startDate: '2026-11-10' })).toEqual(['b', 'c']);
    expect(filterIds({ dateBasis: 'activityDate', endDate: '2026-11-09' })).toEqual(['a']);
  });

  it('ignores an invalid range', () => {
    expect(
      filterIds({ dateBasis: 'activityDate', startDate: '2026-11-20', endDate: '2026-11-01' }),
    ).toEqual(['a', 'b', 'c']);
  });

  it('formats the export summary line', () => {
    expect(formatTaskDateRangeSummary(DEFAULT_TASK_DATE_RANGE)).toBeNull();
    expect(
      formatTaskDateRangeSummary({
        dateBasis: 'activityDate',
        startDate: '2026-12-01',
        endDate: '2026-12-22',
      }),
    ).toBe('Due date: 1 Dec 2026 – 22 Dec 2026');
    expect(formatTaskDateRangeSummary({ dateBasis: 'createdAt', startDate: '2026-12-01' })).toBe(
      'system_entry_date: from 1 Dec 2026',
    );
    expect(formatTaskDateRangeSummary({ dateBasis: 'activityDate', endDate: '2026-12-22' })).toBe(
      'Due date: until 22 Dec 2026',
    );
    expect(
      formatTaskDateRangeSummary({
        dateBasis: 'activityDate',
        startDate: '2026-12-22',
        endDate: '2026-12-01',
      }),
    ).toBeNull();
  });
});
