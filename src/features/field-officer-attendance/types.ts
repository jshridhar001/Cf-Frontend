export type AttendanceOfficer = {
  id: string;
  name: string;
  email: string;
};

export type AttendanceFieldFarmer = {
  id: string;
  name: string;
};

export type AttendanceField = {
  id: string;
  name: string;
  acres: string;
  farmer: AttendanceFieldFarmer & {
    station?: { id: string; name: string } | null;
    family?: { id: string; name: string } | null;
  };
};

export type FieldOfficerAttendance = {
  id: string;
  attendanceDate: string;
  startTime: string;
  endTime: string;
  startingLocation: string;
  endingLocation: string;
  kmsTravelled: string;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  officer: AttendanceOfficer;
  fields: AttendanceField[];
};

export type AttendanceListResponse = {
  success: true;
  data: FieldOfficerAttendance[];
};

export type AttendanceResponse = {
  success: true;
  data: FieldOfficerAttendance;
};

export type CreateAttendanceInput = {
  officerId?: string;
  attendanceDate: string;
  startTime: string;
  endTime: string;
  startingLocation: string;
  endingLocation: string;
  kmsTravelled: number;
  remarks?: string | null;
  fieldIds: string[];
};

export type UpdateAttendanceInput = {
  attendanceDate?: string;
  startTime?: string;
  endTime?: string;
  startingLocation?: string;
  endingLocation?: string;
  kmsTravelled?: number;
  remarks?: string | null;
  fieldIds?: string[];
};

export type ListAttendanceParams = {
  officerId?: string;
  from?: string;
  to?: string;
};
