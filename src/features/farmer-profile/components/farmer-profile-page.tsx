import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FarmerDetailsCard } from '@/features/farmer-profile/components/farmer-details-card';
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

export function FarmerProfilePage() {
  return (
    <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
      <BackToFarmers />
      <FarmerDetailsCard />
      <FarmerProfileTabs />
    </div>
  );
}
