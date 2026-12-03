export const DAILY_REPORT_ACTIVITY_TYPES = [
  'PLANTATION',
  'IRRIGATION',
  'ROUGING',
  'DEHAULMING',
  'STRIP_TEST',
  'FIELD_VISIT',
] as const;

export type DailyReportActivityType = (typeof DAILY_REPORT_ACTIVITY_TYPES)[number];

export const DAILY_REPORT_DATE_BASES = ['createdAt', 'activityDate'] as const;

export type DailyReportDateBasis = (typeof DAILY_REPORT_DATE_BASES)[number];

export type DailyReportCountKey =
  | 'plantation'
  | 'irrigation'
  | 'rouging'
  | 'dehaulming'
  | 'stripTest'
  | 'fieldVisit';

export type DailyReportCounts = Record<DailyReportCountKey, number> & { total: number };

export type DailyReportFilters = {
  startDate: string | null;
  endDate: string | null;
  dateBasis: DailyReportDateBasis;
  timezone: string;
  officerId: string | null;
};

export type DailyReportOfficer = {
  id: string;
  name: string;
  email: string;
};

export type DailyReportNamedRef = {
  id: string;
  name: string;
};

export type DailyReportEntry = {
  id: string;
  activityType: DailyReportActivityType;
  activityDate: string | null;
  createdAt: string;
  field: { id: string; name: string; acres: string } | null;
  farmer: {
    id: string;
    name: string;
    station: DailyReportNamedRef | null;
    family: DailyReportNamedRef | null;
  } | null;
  /** Shape varies by `activityType`. */
  details: Record<string, unknown> | null;
};

export type DailyReportRow = {
  rowId: string;
  date: string;
  officer: DailyReportOfficer;
  counts: DailyReportCounts;
  entries: DailyReportEntry[];
};

export type DailyReport = {
  filters: DailyReportFilters;
  totals: DailyReportCounts;
  rows: DailyReportRow[];
};

export type DailyReportResponse = {
  success: boolean;
  data: DailyReport;
};

/** Query params sent to the API. Only defined values are sent. */
export type DailyReportParams = {
  startDate?: string;
  endDate?: string;
  dateBasis?: DailyReportDateBasis;
  timezone?: string;
  officerId?: string;
};
