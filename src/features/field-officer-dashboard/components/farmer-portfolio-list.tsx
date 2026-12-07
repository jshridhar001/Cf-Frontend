import { UsersIcon } from 'lucide-react';
import { Accordion } from '@/components/ui/accordion';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { FarmerCard } from '@/features/field-officer-dashboard/components/farmer-card';
import type { OfficerFarmer } from '@/features/field-officer-dashboard/types';

type FarmerPortfolioListProps = {
  farmers: OfficerFarmer[];
  searchQuery: string;
  emptyDescription?: string;
};

export function FarmerPortfolioList({
  farmers,
  searchQuery,
  emptyDescription = 'Fields assigned to you will show their farmers here.',
}: FarmerPortfolioListProps) {
  if (farmers.length === 0) {
    const hasSearch = searchQuery.trim().length > 0;

    return (
      <Empty className="border bg-muted/20">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <UsersIcon />
          </EmptyMedia>
          <EmptyTitle>{hasSearch ? 'No matching farmers' : 'No farmers assigned'}</EmptyTitle>
          <EmptyDescription>
            {hasSearch ? 'Try a different name, account number, or family.' : emptyDescription}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <Accordion type="multiple" className="bg-card">
      {farmers.map((farmer) => (
        <FarmerCard key={farmer.id} farmer={farmer} />
      ))}
    </Accordion>
  );
}
