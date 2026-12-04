import {
  ArrowLeftRight,
  ClipboardList,
  FileChartColumn,
  FileText,
  type LucideIcon,
  Sprout,
  Truck,
  Users,
  Warehouse,
} from 'lucide-react';
import { canAccessAdminRoutes } from '@/features/auth/lib/authorization';

export type DashboardModulePath =
  | '/farmers'
  | '/seed_contract'
  | '/seed_requisition'
  | '/seed_dispatch'
  | '/field_operations'
  | '/cold_storage'
  | '/cf_report';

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
    id: 'field-operations',
    title: 'Field Operations',
    description: 'Oversee plantations, field visits, crop inspections, and agronomic activities.',
    icon: Sprout,
    to: '/field_operations',
  },
  {
    id: 'cold-storage',
    title: 'Cold Storage',
    description: 'Monitor cold store inventory, gate passes, and facility storage status.',
    icon: Warehouse,
    to: '/cold_storage',
  },
  {
    id: 'transfer-stock',
    title: 'Transfer Stock',
    description: 'Coordinate stock transfers between facilities, growers, and storage locations.',
    icon: ArrowLeftRight,
  },
];

const FIELD_OPERATIONS_MODULE_ID = 'field-operations';

export function dashboardModulesForRole(role?: string | null): readonly DashboardModule[] {
  if (canAccessAdminRoutes(role)) return DASHBOARD_MODULES;
  return DASHBOARD_MODULES.filter((module) => module.id === FIELD_OPERATIONS_MODULE_ID);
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
];
