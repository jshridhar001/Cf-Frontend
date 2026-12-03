import {
  ArrowLeftRight,
  ClipboardList,
  FileText,
  type LucideIcon,
  Sprout,
  Truck,
  Warehouse,
} from 'lucide-react';

export type DashboardModulePath =
  | '/seed_contract'
  | '/seed_requisition'
  | '/seed_dispatch'
  | '/field_operations'
  | '/cold_storage';

export type DashboardModule = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  to?: DashboardModulePath;
};

export const DASHBOARD_MODULES: readonly DashboardModule[] = [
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
