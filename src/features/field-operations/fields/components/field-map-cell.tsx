import { Map as MapIcon } from 'lucide-react';
import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import type { FieldMaster } from '@/features/field-operations/fields/types';
import { FieldPlotMap } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/components/field-plot-map';
import { getFieldSurvey } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/lib/field-survey';
import { cn } from '@/lib/utils';

export function FieldMapCell({
  field,
  onView,
  viewClassName,
}: {
  field: FieldMaster;
  onView: () => void;
  viewClassName?: string;
}) {
  const survey = useMemo(
    () => (field.geoLocation ? getFieldSurvey(field.geoLocation) : null),
    [field.geoLocation],
  );

  if (!survey) {
    return <span className="text-muted-foreground">—</span>;
  }

  return (
    <div className="flex items-center gap-2">
      <FieldPlotMap boundary={survey.boundary} label={`Plot preview of ${field.name}`} />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={cn(viewClassName)}
        onClick={onView}
      >
        <MapIcon />
        View
      </Button>
    </div>
  );
}
