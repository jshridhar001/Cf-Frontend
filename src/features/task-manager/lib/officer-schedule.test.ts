import { describe, expect, it } from 'vitest';
import type { FieldTask } from '@/features/field-operations/field-task/types';
import {
  buildOfficerSchedule,
  formatScheduleDay,
} from '@/features/task-manager/lib/officer-schedule';

const farmer = {
  id: 'farmer-1',
  name: 'Abhi Singh',
  station: { id: 'station-1', name: 'Banda' },
  family: null,
};

function task(overrides: Partial<FieldTask> = {}): FieldTask {
  return {
    id: 'task-1',
    fieldId: 'field-b',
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
      id: 'field-b',
      name: 'South plot',
      acres: '1.000',
      farmerId: 'farmer-1',
      farmer,
    },
    plantation: { id: 'plantation-1', startDate: '2026-11-01', endDate: null },
    assignedOfficer: { id: 'officer-1', name: 'Deepak Satwal', email: 'deepak@example.com' },
    ...overrides,
  };
}

describe('officer schedule', () => {
  it('keeps fields in first-seen order and uses inclusive start and end dates', () => {
    const schedule = buildOfficerSchedule(
      [
        task(),
        task({
          id: 'task-2',
          fieldId: 'field-a',
          activityType: 'DEHAULMING',
          startDate: '2026-11-06',
          endDate: '2026-11-10',
          field: { id: 'field-a', name: 'North plot', acres: '2', farmerId: 'farmer-1', farmer },
        }),
        task({
          id: 'task-3',
          activityType: 'STRIP_TEST_POST_DEHAULMING',
          startDate: '2026-11-10',
          endDate: '2026-11-10',
        }),
      ],
      '2026-10-25',
    );

    const fields = schedule.tasks.filter((item) => item.type === 'summary');
    expect(fields.map((item) => item.fieldName)).toEqual(['South plot', 'North plot']);
    expect(fields[0]?.rowNumber).toBe(1);
    expect(formatScheduleDay(schedule.start)).toBe('2026-11-01');
    expect(formatScheduleDay(schedule.end)).toBe('2026-11-10');
    expect(schedule.todayInRange).toBe(false);

    const lastBar = fields[0]?.activities?.find((item) => item.id === 'task-3');
    const firstBar = fields[0]?.activities?.find((item) => item.id === 'task-1');
    expect(firstBar?.left).toBe(0);
    expect((lastBar?.left ?? 0) + (lastBar?.width ?? 0)).toBeCloseTo(100);
    expect(schedule.tasks.find((item) => item.id === 'task-2')?.end?.getDate()).toBe(10);
  });

  it('leaves a gap when the next activity starts after the previous one ends', () => {
    const schedule = buildOfficerSchedule(
      [
        task({ startDate: '2026-11-01', endDate: '2026-11-03' }),
        task({
          id: 'task-2',
          activityType: 'DEHAULMING',
          startDate: '2026-11-06',
          endDate: '2026-11-08',
        }),
      ],
      '2026-10-25',
    );
    const bars = schedule.tasks.find((item) => item.type === 'summary')?.activities ?? [];
    const first = bars.find((item) => item.id === 'task-1');
    const second = bars.find((item) => item.id === 'task-2');

    expect(second && first ? second.left : 0).toBeGreaterThan(
      (first?.left ?? 0) + (first?.width ?? 0),
    );
    expect(second).toMatchObject({
      fieldName: 'South plot',
      rowNumber: 1,
      startDate: '2026-11-06',
      endDate: '2026-11-08',
    });
  });

  it('treats today as inside the range on the first and last day', () => {
    const inside = buildOfficerSchedule([task()], '2026-11-01');
    const lastDay = buildOfficerSchedule([task()], '2026-11-05');
    const after = buildOfficerSchedule([task()], '2026-11-06');

    expect(inside.todayInRange).toBe(true);
    expect(lastDay.todayInRange).toBe(true);
    expect(after.todayInRange).toBe(false);
  });

  it('hides completed rouging while keeping other statuses and completed strip tests', () => {
    const schedule = buildOfficerSchedule(
      [
        task({ id: 'done-1', status: 'DONE' }),
        task({
          id: 'done-strip',
          status: 'DONE',
          activityType: 'STRIP_TEST_PRE_DEHAULMING',
          name: 'Strip Test (Pre-Dehaulming)',
          startDate: '2026-11-04',
          endDate: '2026-11-05',
        }),
        task({
          id: 'pending-1',
          status: 'PENDING',
          activityType: 'DEHAULMING',
          startDate: '2026-11-06',
          endDate: '2026-11-08',
        }),
        task({
          id: 'cancelled-1',
          status: 'CANCELLED',
          activityType: 'STRIP_TEST_PRE_DEHAULMING',
          startDate: '2026-11-09',
          endDate: '2026-11-10',
        }),
        task({
          id: 'progress-1',
          status: 'IN_PROGRESS',
          activityType: 'HARVESTING_ADVISORY',
          startDate: '2026-11-11',
          endDate: '2026-11-12',
        }),
      ],
      '2026-10-25',
    );

    expect(schedule.taskCount).toBe(4);
    expect(schedule.fieldCount).toBe(1);
    expect(schedule.tasks.find((item) => item.id === 'done-1')).toBeUndefined();
    expect(schedule.tasks.map((item) => item.id)).toEqual(
      expect.arrayContaining(['done-strip', 'pending-1', 'cancelled-1', 'progress-1']),
    );
    const bars = schedule.tasks.find((item) => item.type === 'summary')?.activities ?? [];
    expect(bars.map((item) => item.id)).toEqual([
      'done-strip',
      'pending-1',
      'cancelled-1',
      'progress-1',
    ]);
    expect(bars.find((item) => item.id === 'done-strip')?.completed).toBe(true);
  });

  it('keeps a field row when its only remaining work is a completed or short strip test', () => {
    const schedule = buildOfficerSchedule(
      [
        task({
          id: 'done-rouging',
          fieldId: 'field-done',
          status: 'DONE',
          field: {
            id: 'field-done',
            name: 'Done plot',
            acres: '1',
            farmerId: 'farmer-1',
            farmer,
          },
        }),
        task({
          id: 'done-strip',
          fieldId: 'field-done',
          status: 'DONE',
          activityType: 'STRIP_TEST_PRE_DEHAULMING',
          name: 'Strip Test (Pre-Dehaulming)',
          startDate: '2026-11-12',
          endDate: '2026-11-12',
          field: {
            id: 'field-done',
            name: 'Done plot',
            acres: '1',
            farmerId: 'farmer-1',
            farmer,
          },
        }),
        task({
          id: 'done-rouging-open-strip-field',
          fieldId: 'field-strip',
          status: 'DONE',
          field: {
            id: 'field-strip',
            name: 'Strip plot',
            acres: '1',
            farmerId: 'farmer-1',
            farmer,
          },
        }),
        task({
          id: 'open-strip',
          fieldId: 'field-strip',
          status: 'PENDING',
          activityType: 'STRIP_TEST_PRE_DEHAULMING',
          name: 'Strip Test (Pre-Dehaulming)',
          startDate: '2026-11-13',
          endDate: '2026-11-13',
          field: {
            id: 'field-strip',
            name: 'Strip plot',
            acres: '1',
            farmerId: 'farmer-1',
            farmer,
          },
        }),
        task({
          id: 'other-field',
          fieldId: 'field-a',
          status: 'PENDING',
          startDate: '2026-11-06',
          endDate: '2026-11-08',
          field: { id: 'field-a', name: 'North plot', acres: '2', farmerId: 'farmer-1', farmer },
        }),
      ],
      '2026-10-25',
    );

    const fields = schedule.tasks.filter((item) => item.type === 'summary');
    expect(schedule.fieldCount).toBe(3);
    expect(fields.map((item) => item.fieldName)).toEqual(['Done plot', 'Strip plot', 'North plot']);

    for (const fieldName of ['Done plot', 'Strip plot']) {
      const bars = fields.find((item) => item.fieldName === fieldName)?.activities ?? [];
      expect(bars).toHaveLength(1);
      expect(bars[0]?.activityType).toBe('STRIP_TEST_PRE_DEHAULMING');
      expect(bars[0]?.label).toBe('Strip Test (Pre-Dehaulming)');
      expect(bars[0]?.width).toBeCloseTo(100);
      const summary = fields.find((item) => item.fieldName === fieldName);
      expect(summary?.start?.getDate()).toBe(fieldName === 'Done plot' ? 12 : 13);
      expect(summary?.end?.getDate()).toBe(fieldName === 'Done plot' ? 13 : 14);
    }

    expect(fields.find((item) => item.fieldName === 'Done plot')?.activities?.[0]?.completed).toBe(
      true,
    );
    expect(fields.find((item) => item.fieldName === 'Strip plot')?.activities?.[0]?.completed).toBe(
      false,
    );
  });

  it('still places a strip-test bar when the API dates include a timestamp', () => {
    const schedule = buildOfficerSchedule(
      [
        task({
          id: 'strip-timestamp',
          activityType: 'STRIP_TEST_PRE_DEHAULMING',
          name: 'Strip Test (Pre-Dehaulming)',
          startDate: '2026-11-12T00:00:00.000Z',
          endDate: '2026-11-14T18:30:00.000Z',
        }),
      ],
      '2026-10-25',
    );

    const bar = schedule.tasks.find((item) => item.type === 'summary')?.activities?.[0];
    expect(schedule.fieldCount).toBe(1);
    expect(
      formatScheduleDay(schedule.tasks.find((item) => item.type === 'summary')?.end ?? null),
    ).toBe('2026-11-14');
    expect(bar).toMatchObject({
      id: 'strip-timestamp',
      startDate: '2026-11-12',
      endDate: '2026-11-14',
      activityType: 'STRIP_TEST_PRE_DEHAULMING',
    });
  });
});
