import {
  ArrowLeftRight,
  CalendarClock,
  ClipboardList,
  FileChartColumn,
  FileText,
  ListTodo,
  type LucideIcon,
  Radar,
  Sprout,
  Truck,
  Users,
  Warehouse,
} from 'lucide-react';
import { canAccessAdminRoutes, isFieldOfficerRole } from '@/features/auth/lib/authorization';

export type DashboardModulePath =
  | '/farmers'
  | '/seed_contract'
  | '/seed_requisition'
  | '/seed_dispatch'
  | '/field_operations'
  | '/field_officer_attendance'
  | '/field_officer_monitor'
  | '/task_manager'
  | '/cold_storage'
  | '/transfer_stock'
  | '/cf_report'
  | '/field_activity_daily_report';

export type DashboardModule = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  to?: DashboardModulePath;
};

export const DASHBOARD_MODULES: readonly DashboardModule[] = [
  {
    id: 'farmers',
    title: 'Farmers',
    description: 'Growers who already have a seed contract.',
    icon: Users,
    to: '/farmers',
  },
  {
    id: 'seed-contract',
    title: 'Seed Contract',
    description: 'Manage grower agreements, seasonal commitments, and contract documentation.',
    icon: FileText,
    to: '/seed_contract',
  },
  {
    id: 'seed-requisition',
    title: 'Seed Requisition',
    description: 'Track seed demand requests, variety allocations, and approval workflows.',
    icon: ClipboardList,
    to: '/seed_requisition',
  },
  {
    id: 'seed-dispatch',
    title: 'Seed Dispatch',
    description: 'Schedule seed deliveries, monitor dispatch lots, and confirm receipts.',
    icon: Truck,
    to: '/seed_dispatch',
  },
  {
    id: 'transfer-stock',
    title: 'Transfer Stock',
    description: 'Coordinate stock transfers between facilities, growers, and storage locations.',
    icon: ArrowLeftRight,
    to: '/transfer_stock',
  },
  {
    id: 'field-operations',
    title: 'Field Operations',
    description:
      'Manage registered fields, plantation work from planting to dehaulming, and field officer visits and tasks.',
    icon: Sprout,
    to: '/field_operations',
  },
  {
    id: 'field-officer-attendance',
    title: 'Field Officer Attendance',
    description: 'Log daily start and end times, fields visited, and remarks for field officers.',
    icon: CalendarClock,
    to: '/field_officer_attendance',
  },
  {
    id: 'field-officer-monitor',
    title: 'Field Officer Monitor',
    description:
      'Review attendance, assigned farmers, field entries, and tasks for every field officer.',
    icon: Radar,
    to: '/field_officer_monitor',
  },
  {
    id: 'task-manager',
    title: 'Task Manager',
    description: 'Track scheduled field tasks across plantations and field officers.',
    icon: ListTodo,
    to: '/task_manager',
  },
  {
    id: 'cold-storage',
    title: 'Cold Storage',
    description: 'Monitor cold store inventory, gate passes, and facility storage status.',
    icon: Warehouse,
    to: '/cold_storage',
  },
];

const FARMERS_MODULE_ID = 'farmers';
const FIELD_OFFICER_ATTENDANCE_MODULE_ID = 'field-officer-attendance';
const TASK_MANAGER_MODULE_ID = 'task-manager';
const FIELD_STAFF_MODULE_IDS = new Set([
  FARMERS_MODULE_ID,
  FIELD_OFFICER_ATTENDANCE_MODULE_ID,
  TASK_MANAGER_MODULE_ID,
]);

const ALL_FARMERS_LIST_MODULE: Pick<DashboardModule, 'title' | 'description'> = {
  title: 'All Farmers List',
  description: 'Browse growers with seed contracts and open their profiles.',
};

const MY_ATTENDANCE_MODULE: Pick<DashboardModule, 'title' | 'description'> = {
  title: 'My Attendance',
  description: 'Log your daily start and end times, fields visited, and remarks.',
};

const MY_TASKS_MODULE: Pick<DashboardModule, 'title' | 'description'> = {
  title: 'My Tasks',
  description: 'See the field tasks and season schedule assigned to you.',
};

export function dashboardModulesForRole(role?: string | null): readonly DashboardModule[] {
  const isFieldOfficer = isFieldOfficerRole(role);

  // Attendance is not a head-office module — only field officers get it.
  const modules = canAccessAdminRoutes(role)
    ? DASHBOARD_MODULES.filter((module) => module.id !== FIELD_OFFICER_ATTENDANCE_MODULE_ID)
    : DASHBOARD_MODULES.filter((module) => {
        if (!FIELD_STAFF_MODULE_IDS.has(module.id)) return false;
        if (module.id === FIELD_OFFICER_ATTENDANCE_MODULE_ID) return isFieldOfficer;
        return true;
      });

  if (!isFieldOfficer) return modules;
  return modules.map((module) => {
    if (module.id === FARMERS_MODULE_ID) return { ...module, ...ALL_FARMERS_LIST_MODULE };
    if (module.id === FIELD_OFFICER_ATTENDANCE_MODULE_ID) {
      return { ...module, ...MY_ATTENDANCE_MODULE };
    }
    if (module.id === TASK_MANAGER_MODULE_ID) return { ...module, ...MY_TASKS_MODULE };
    return module;
  });
}

export const MASTER_REPORT_MODULES: readonly DashboardModule[] = [
  {
    id: 'cf-report',
    title: 'CF Report',
    description:
      'Farmer-wise view of contracts, requisitions, dispatches, fields, and crop activity.',
    icon: FileChartColumn,
    to: '/cf_report',
  },
  {
    id: 'field-activity-daily-report',
    title: 'Field Activity Daily Report',
    description:
      'One row per officer per day for plantation, irrigation, rouging, dehaulming, strip test, and field visit.',
    icon: CalendarClock,
    to: '/field_activity_daily_report',
  },
];
