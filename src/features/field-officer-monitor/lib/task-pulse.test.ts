import { describe, expect, it } from 'vitest';
import { buildTaskPulse } from '@/features/field-officer-monitor/lib/task-pulse';
import type { FieldTask } from '@/features/field-operations/field-task/types';

const farmer = {
  id: 'farmer-1',
  name: 'Abhi Singh',
  station: { id: 'station-1', name: 'Banda' },
  family: null,
};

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
      farmer,
    },
    plantation: { id: 'plantation-1', startDate: '2026-11-01', endDate: null },
    assignedOfficer: { id: 'officer-1', name: 'Anita Sharma', email: 'anita@example.com' },
    ...overrides,
  };
}

describe('buildTaskPulse', () => {
  it('counts pending, due soon, overdue, in progress, and done', () => {
    const pulse = buildTaskPulse(
      [
        task({ id: 'pending', status: 'PENDING', dueDate: '2026-11-10' }),
        task({ id: 'due-soon', status: 'PENDING', dueDate: '2026-11-03' }),
        task({ id: 'overdue', status: 'PENDING', dueDate: '2026-10-20' }),
        task({ id: 'progress', status: 'IN_PROGRESS', dueDate: '2026-11-08' }),
        task({ id: 'done', status: 'DONE', dueDate: '2026-10-01' }),
        task({ id: 'cancelled', status: 'CANCELLED', dueDate: '2026-10-01' }),
      ],
      '2026-11-01',
    );

    expect(pulse).toEqual({
      pending: 3,
      dueSoon: 2,
      overdue: 1,
      inProgress: 1,
      done: 1,
      total: 6,
    });
  });

  it('returns zeros for an empty task list', () => {
    expect(buildTaskPulse([], '2026-11-01')).toEqual({
      pending: 0,
      dueSoon: 0,
      overdue: 0,
      inProgress: 0,
      done: 0,
      total: 0,
    });
  });
});
