import { Link } from '@tanstack/react-router';
import {
  ChevronDown,
  Landmark,
  MapPin,
  Phone,
  SquarePenIcon,
  Trash2Icon,
  User,
  Users,
} from 'lucide-react';
import { type ComponentProps, type ReactNode, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  type Farmer,
  formatFarmerAccountType,
  formatFarmerStatus,
  getFarmerFamilyLabel,
  getFarmerPlacePath,
} from '@/features/master/farmers/types';
import { cn } from '@/lib/utils';

function FarmerRow({
  icon: Icon,
  value,
  muted = false,
}: {
  icon: typeof Phone;
  value: ReactNode;
  muted?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
      <p
        className={cn(
          'truncate text-sm',
          muted ? 'text-muted-foreground' : 'font-medium text-foreground',
        )}
      >
        {value}
      </p>
    </div>
  );
}

function CardIconButton({ className, ...props }: ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className={cn(
        'relative size-8 text-muted-foreground after:absolute after:-inset-1.5 after:content-[""] hover:text-foreground sm:after:hidden',
        className,
      )}
      {...props}
    />
  );
}

function farmerRemarkLines(farmer: Farmer) {
  return farmer.seedContracts.flatMap((contract) => {
    const remarks = contract.remarks?.trim();
    if (!remarks) return [];
    const variety = contract.variety?.name?.trim();
    return [{ id: contract.id, text: variety ? `${variety}: ${remarks}` : remarks }];
  });
}

export function FarmerCard({
  farmer,
  onEdit,
  onDelete,
  linkToProfile = false,
}: {
  farmer: Farmer;
  onEdit: (farmer: Farmer) => void;
  onDelete: (farmer: Farmer) => void;
  linkToProfile?: boolean;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const placeLabel = getFarmerPlacePath(farmer) || '—';
  const isActive = farmer.status === 'ACTIVE';
  const familyName = getFarmerFamilyLabel(farmer);
  const familyAccount =
    farmer.family?.accountNumber?.trim() || farmer.familyAccountNumber?.trim() || '';
  const remarks = farmerRemarkLines(farmer);

  return (
    <Card className="relative h-full gap-3 py-4 transition-colors hover:bg-muted/40">
      <div className="flex flex-1 flex-col gap-3 rounded-t-4xl">
        <CardHeader className="px-4">
          <CardTitle className="line-clamp-2 min-h-12 pr-2 font-heading text-base leading-6 font-semibold tracking-tight">
            {linkToProfile ? (
              <Link
                to="/farmers/$id"
                params={{ id: farmer.id }}
                className="font-medium text-primary"
              >
                {farmer.name}
              </Link>
            ) : (
              farmer.name
            )}{' '}
            <span className="text-sm font-normal text-muted-foreground">
              (#{farmer.accountNumber})
            </span>
          </CardTitle>
          <CardAction>
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
              <User className="size-4 text-primary" aria-hidden />
            </div>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-1.5 px-4">
          <FarmerRow
            icon={Users}
            value={
              linkToProfile && farmer.familyId ? (
                <>
                  {formatFarmerAccountType(farmer.accountType)} ·{' '}
                  <Link
                    to="/families/$id"
                    params={{ id: farmer.familyId }}
                    className="font-medium text-primary"
                  >
                    {familyName}
                  </Link>
                </>
              ) : (
                `${formatFarmerAccountType(farmer.accountType)} · ${familyName}`
              )
            }
            muted
          />
          <FarmerRow icon={Phone} value={farmer.mobileNumber} />
          <FarmerRow icon={MapPin} value={placeLabel} muted />
          <FarmerRow
            icon={Landmark}
            value={`${farmer.bankName} · ${farmer.bankAccountNumber} · ${farmer.ifscCode}`}
            muted
          />
          {detailsOpen ? (
            <div className="flex flex-col gap-2 pt-1">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Family
              </p>
              <p className="text-sm">{formatFarmerAccountType(farmer.accountType)}</p>
              <p className="text-sm whitespace-normal">
                {linkToProfile && farmer.familyId ? (
                  <Link
                    to="/families/$id"
                    params={{ id: farmer.familyId }}
                    className="font-medium text-primary"
                  >
                    {familyName}
                  </Link>
                ) : (
                  familyName
                )}
                {familyAccount ? ` · #${familyAccount}` : ''}
              </p>
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Remarks
              </p>
              {remarks.length === 0 ? (
                <p className="text-sm text-muted-foreground">No remarks</p>
              ) : (
                remarks.map((remark) => (
                  <p key={remark.id} className="text-sm whitespace-normal text-muted-foreground">
                    {remark.text}
                  </p>
                ))
              )}
            </div>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="pointer-events-auto relative z-10 mt-auto h-8 w-fit px-2 text-muted-foreground"
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen((open) => !open)}
          >
            {detailsOpen ? 'View less' : 'View more'}
            <ChevronDown data-icon="inline-end" className={cn(detailsOpen && 'rotate-180')} />
          </Button>
        </CardContent>
      </div>

      <Separator className="mx-4" />

      <CardFooter className="justify-between gap-2 px-4">
        <Badge
          variant="outline"
          className={
            isActive
              ? 'border-primary/25 bg-primary/10 text-primary'
              : 'border-border bg-muted text-muted-foreground'
          }
        >
          {formatFarmerStatus(farmer.status)}
        </Badge>
        <div className="pointer-events-auto relative z-10 flex items-center gap-0.5">
          <CardIconButton aria-label={`Edit ${farmer.name}`} onClick={() => onEdit(farmer)}>
            <SquarePenIcon />
          </CardIconButton>
          <CardIconButton
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            aria-label={`Delete ${farmer.name}`}
            onClick={() => onDelete(farmer)}
          >
            <Trash2Icon />
          </CardIconButton>
        </div>
      </CardFooter>
    </Card>
  );
}
