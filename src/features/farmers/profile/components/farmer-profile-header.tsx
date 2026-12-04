import { Link, useNavigate } from '@tanstack/react-router';
import {
  ChevronDown,
  Landmark,
  MapPin,
  MapPinned,
  MoreHorizontal,
  Phone,
  SquarePen,
  Trash2,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { PageCard } from '@/components/page-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  InlineStat,
  MetaItem,
  ProfileAvatar,
  StatusPill,
} from '@/features/farmers/profile/components/profile-primitives';
import { DeleteFarmerDialog } from '@/features/master/farmers/components/delete-farmer-dialog';
import { FarmerDrawer } from '@/features/master/farmers/components/farmer-drawer';
import {
  type Farmer,
  formatFarmerAccountType,
  formatFarmerStatus,
  getFarmerDistrictName,
  getFarmerVillageName,
} from '@/features/master/farmers/types';
import { cn } from '@/lib/utils';

function display(value: string | null | undefined) {
  const text = value?.trim();
  return text ? text : '—';
}

export function FarmerProfileHeader({ farmer }: { farmer: Farmer }) {
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const station = farmer.station?.name?.trim() ?? '';
  const village = getFarmerVillageName(farmer);
  const district = getFarmerDistrictName(farmer);
  const place = [village, district].filter(Boolean).join(', ');
  const familyName = farmer.family?.name?.trim() || farmer.familyName?.trim() || '';

  return (
    <>
      <PageCard className="gap-0 overflow-hidden py-0 sm:py-0">
        <div className="relative bg-linear-to-br from-primary/10 via-primary/5 to-transparent px-4 pt-5 pb-5 sm:px-6 sm:pt-6 sm:pb-6">
          <div className="flex items-start gap-4 sm:gap-5">
            <ProfileAvatar name={farmer.name} size="lg" />
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="font-heading text-xl leading-tight font-semibold tracking-tight text-balance sm:text-3xl">
                    {farmer.name}
                  </h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Account{' '}
                    <span className="font-medium text-foreground">#{farmer.accountNumber}</span>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="hidden bg-background/70 sm:inline-flex"
                    onClick={() => setEditOpen(true)}
                  >
                    <SquarePen data-icon="inline-start" />
                    Edit
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="size-10 bg-background/70 sm:size-9"
                        aria-label={`More actions for ${farmer.name}`}
                      >
                        <MoreHorizontal />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem className="sm:hidden" onClick={() => setEditOpen(true)}>
                        <SquarePen />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
                        <Trash2 />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <StatusPill active={farmer.status === 'ACTIVE'}>
                  {formatFarmerStatus(farmer.status)}
                </StatusPill>
                <Badge variant="outline" className="bg-background/60">
                  {formatFarmerAccountType(farmer.accountType)}
                </Badge>
                {farmer.familyId && familyName ? (
                  <Link
                    to="/families/$id"
                    params={{ id: farmer.familyId }}
                    className="inline-flex h-5 items-center gap-1 rounded-3xl border border-primary/25 bg-primary/10 px-2 text-xs font-medium text-primary transition-colors hover:bg-primary/15"
                  >
                    <Users className="size-3" aria-hidden />
                    <span className="max-w-40 truncate">{familyName}</span>
                  </Link>
                ) : null}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2">
            <MetaItem icon={Phone} href={`tel:${farmer.mobileNumber}`}>
              {farmer.mobileNumber}
            </MetaItem>
            {station ? <MetaItem icon={MapPin}>{station}</MetaItem> : null}
            {place ? <MetaItem icon={MapPinned}>{place}</MetaItem> : null}
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t px-4 py-4 sm:px-6">
          <button
            type="button"
            className="flex h-8 items-center justify-between gap-2 text-sm font-medium md:hidden"
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen((open) => !open)}
          >
            <span className="inline-flex items-center gap-2">
              <Landmark className="size-4 text-muted-foreground" aria-hidden />
              Identity and bank details
            </span>
            <ChevronDown
              className={cn(
                'size-4 text-muted-foreground transition-transform',
                detailsOpen && 'rotate-180',
              )}
              aria-hidden
            />
          </button>
          <dl
            className={cn(
              'grid-cols-2 gap-x-6 gap-y-4 md:grid md:grid-cols-5',
              detailsOpen ? 'grid' : 'hidden',
            )}
          >
            <InlineStat label="Aadhaar number" value={display(farmer.aadharNumber)} />
            <InlineStat label="PAN number" value={display(farmer.panNumber)} />
            <InlineStat label="Bank" value={display(farmer.bankName)} />
            <InlineStat label="Account number" value={display(farmer.bankAccountNumber)} />
            <InlineStat label="IFSC" value={display(farmer.ifscCode)} />
          </dl>
        </div>
      </PageCard>

      <FarmerDrawer farmer={farmer} open={editOpen} onOpenChange={setEditOpen} />
      <DeleteFarmerDialog
        farmer={farmer}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={() => {
          void navigate({ to: '/master/farmers' });
        }}
      />
    </>
  );
}
