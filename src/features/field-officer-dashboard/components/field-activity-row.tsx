import { Link } from '@tanstack/react-router';
import { Badge } from '@/components/ui/badge';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemTitle,
} from '@/components/ui/item';
import type { OfficerField } from '@/features/field-officer-dashboard/types';

function formatAcres(acres: string) {
  const parsed = Number(acres);
  if (Number.isNaN(parsed)) return acres;
  return parsed.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 3,
  });
}

type ActivityBadge = {
  key: string;
  label: string;
};

function activityBadges(field: OfficerField): ActivityBadge[] {
  const { activity } = field;
  const badges: ActivityBadge[] = [];

  if (activity.plantation.count > 0) {
    badges.push({
      key: 'plantation',
      label: `Plantation ${activity.plantation.count} · ${formatAcres(activity.plantation.acres)} ac`,
    });
  }
  if (activity.irrigation.count > 0) {
    badges.push({ key: 'irrigation', label: `Irrigation ${activity.irrigation.count}` });
  }
  if (activity.rouging.count > 0) {
    badges.push({ key: 'rouging', label: `Rouging ${activity.rouging.count}` });
  }
  if (activity.dehaulming.count > 0) {
    badges.push({ key: 'dehaulming', label: `Dehaulming ${activity.dehaulming.count}` });
  }
  if (activity.stripTest.count > 0) {
    badges.push({ key: 'stripTest', label: `Strip test ${activity.stripTest.count}` });
  }

  return badges;
}

type FieldActivityRowProps = {
  farmerId: string;
  field: OfficerField;
};

export function FieldActivityRow({ farmerId, field }: FieldActivityRowProps) {
  const badges = activityBadges(field);

  return (
    <Item variant="outline" size="sm" className="bg-background">
      <ItemContent>
        <ItemTitle>
          <Link
            to="/farmers/$id/fields/$fieldId"
            params={{ id: farmerId, fieldId: field.id }}
            className="font-medium text-primary hover:underline"
          >
            {field.name}
          </Link>
        </ItemTitle>
        <ItemDescription>{formatAcres(field.acres)} acres registered</ItemDescription>
      </ItemContent>
      <ItemFooter className="mt-1 flex flex-wrap gap-1.5">
        {badges.length > 0 ? (
          badges.map((badge) => (
            <Badge key={badge.key} variant="secondary">
              {badge.label}
            </Badge>
          ))
        ) : (
          <span className="text-xs text-muted-foreground">No entries yet</span>
        )}
      </ItemFooter>
    </Item>
  );
}
