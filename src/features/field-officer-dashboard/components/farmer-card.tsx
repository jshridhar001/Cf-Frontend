import { useNavigate } from '@tanstack/react-router';
import type { KeyboardEvent, MouseEvent } from 'react';
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { ItemGroup } from '@/components/ui/item';
import { FieldActivityRow } from '@/features/field-officer-dashboard/components/field-activity-row';
import type { OfficerFarmer } from '@/features/field-officer-dashboard/types';

function formatAcres(acres: number) {
  return acres.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  });
}

function totalFieldAcres(farmer: OfficerFarmer) {
  return farmer.fields.reduce((total, field) => {
    const acres = Number(field.acres);
    return total + (Number.isNaN(acres) ? 0 : acres);
  }, 0);
}

type FarmerCardProps = {
  farmer: OfficerFarmer;
};

export function FarmerCard({ farmer }: FarmerCardProps) {
  const navigate = useNavigate();
  const fieldLabel = farmer.fields.length === 1 ? '1 field' : `${farmer.fields.length} fields`;
  const acresLabel = `${formatAcres(totalFieldAcres(farmer))} acres`;

  const openFarmerProfile = (event: MouseEvent | KeyboardEvent) => {
    event.preventDefault();
    event.stopPropagation();
    void navigate({ to: '/farmers/$id', params: { id: farmer.id } });
  };

  return (
    <AccordionItem value={farmer.id}>
      <AccordionTrigger className="min-h-11 items-center py-3.5 hover:no-underline sm:py-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 pr-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span
              role="link"
              tabIndex={0}
              className="truncate font-heading text-base font-semibold tracking-tight text-primary hover:underline"
              onClick={openFarmerProfile}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  openFarmerProfile(event);
                }
              }}
            >
              {farmer.name}
            </span>
            <Badge variant="outline">{fieldLabel}</Badge>
            <Badge variant="secondary">{acresLabel}</Badge>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span className="tabular-nums">{farmer.accountNumber}</span>
            {farmer.family ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">{farmer.family.name}</span>
              </>
            ) : null}
            {farmer.station ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">{farmer.station.name}</span>
              </>
            ) : null}
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <ItemGroup className="gap-2.5">
          {farmer.fields.map((field) => (
            <FieldActivityRow key={field.id} farmerId={farmer.id} field={field} />
          ))}
        </ItemGroup>
      </AccordionContent>
    </AccordionItem>
  );
}
