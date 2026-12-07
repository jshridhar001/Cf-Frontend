export type MonitorRosterOfficer = {
  id: string;
  name: string;
  email: string;
  banned: boolean | null;
  farmerCount: number;
  fieldCount: number;
  fieldAcres: string;
  openTaskCount: number;
  lastAttendanceDate: string | null;
  recentEntryCount: number;
};

export type MonitorRosterResponse = {
  success: true;
  data: MonitorRosterOfficer[];
};

export type MonitorOfficerProfile = {
  id: string;
  name: string;
  email: string;
  banned: boolean | null;
  role: string;
};

export type MonitorOfficerResponse = {
  success: true;
  data: MonitorOfficerProfile;
};

export type TaskPulse = {
  pending: number;
  dueSoon: number;
  overdue: number;
  inProgress: number;
  done: number;
  total: number;
};
