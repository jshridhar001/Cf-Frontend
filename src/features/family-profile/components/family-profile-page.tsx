import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FamilyDetailsCard } from '@/features/family-profile/components/family-details-card';
import { FamilyMembers } from '@/features/family-profile/components/family-members';
import {
  FAMILY_CONTRACTS,
  FAMILY_DISPATCHES,
  FAMILY_FIELDS,
  FAMILY_STOCK,
} from '@/features/family-profile/data/sample-family';
import { FarmerProfileTabs } from '@/features/farmer-profile/components/farmer-profile-tabs';

function BackToFarmers() {
  return (
    <Button
      variant="ghost"
      size="sm"
      className="-ml-2 w-fit text-muted-foreground hover:text-foreground"
      asChild
    >
      <Link to="/farmers">
        <ArrowLeft className="size-4" />
        Back to farmers
      </Link>
    </Button>
  );
}

export function FamilyProfilePage() {
  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      <BackToFarmers />
      <FamilyDetailsCard />
      <FamilyMembers />
      <FarmerProfileTabs
        contracts={FAMILY_CONTRACTS}
        dispatches={FAMILY_DISPATCHES}
        stock={FAMILY_STOCK}
        fields={FAMILY_FIELDS}
        parcelsLabel="this family"
      />
    </div>
  );
}
