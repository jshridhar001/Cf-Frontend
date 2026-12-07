import type { FieldOfficerAttendance } from '@/features/field-officer-attendance/types';
import type {
  DailyReportCounts,
  DailyReportEntry,
  DailyReportRow,
} from '@/features/field-officer-monitor/daily-report/types';
import { emptyCounts } from '@/features/field-officer-monitor/lib/format';

export type AttendanceDaySummary = {
  date: string;
  attendance: FieldOfficerAttendance | null;
  counts: DailyReportCounts;
  entries: DailyReportEntry[];
};

export function mergeAttendanceWithActivity(
  attendances: FieldOfficerAttendance[],
  activityRows: DailyReportRow[],
): AttendanceDaySummary[] {
  const byDate = new Map<string, AttendanceDaySummary>();

  for (const attendance of attendances) {
    byDate.set(attendance.attendanceDate, {
      date: attendance.attendanceDate,
      attendance,
      counts: emptyCounts(),
      entries: [],
    });
  }

  for (const row of activityRows) {
    const existing = byDate.get(row.date);
    if (existing) {
      existing.counts = row.counts;
      existing.entries = row.entries;
    } else {
      byDate.set(row.date, {
        date: row.date,
        attendance: null,
        counts: row.counts,
        entries: row.entries,
      });
    }
  }

  return [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date));
}
