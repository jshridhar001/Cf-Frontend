import { ChartColumn, ClipboardList, LayoutDashboard, type LucideIcon } from 'lucide-react';

export type SeedContractSectionPath =
  | '/seed_contract/overview'
  | '/seed_contract/data-entries'
  | '/seed_contract/reports';

export type SeedContractSectionId = 'overview' | 'data-entries' | 'reports';

export type SeedContractSection = {
  id: SeedContractSectionId;
  title: string;
  description: string;
  icon: LucideIcon;
  to: SeedContractSectionPath;
};

export const SEED_CONTRACT_SECTIONS: readonly SeedContractSection[] = [
  {
    id: 'overview',
    title: 'Overview',
    description: 'See a summary of grower agreements and seasonal commitments.',
    icon: LayoutDashboard,
    to: '/seed_contract/overview',
  },
  {
    id: 'data-entries',
    title: 'Data entries',
    description: 'Add and update seed contract records for the current season.',
    icon: ClipboardList,
    to: '/seed_contract/data-entries',
  },
  {
    id: 'reports',
    title: 'Reports',
    description: 'Review contract figures and export them when you need a report.',
    icon: ChartColumn,
    to: '/seed_contract/reports',
  },
];

export function seedContractSection(id: SeedContractSectionId) {
  const section = SEED_CONTRACT_SECTIONS.find((item) => item.id === id);
  if (!section) {
    throw new Error(`Unknown seed contract section: ${id}`);
  }
  return section;
}
