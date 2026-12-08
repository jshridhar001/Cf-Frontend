import { useCanGoBack, useNavigate, useRouter } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useField } from '@/features/farmer-profile/fields/api/use-field';
import { FieldPlotMap } from '@/features/farmer-profile/fields/components/field-plot-map';
import { getFieldSurvey } from '@/features/farmer-profile/fields/lib/field-survey';
import { FieldActivitiesTab } from '@/features/field-view/components/field-activities-tab';
import { FieldMapDetailsCard } from '@/features/field-view/components/field-map-details-card';
import { FieldVisitsTab } from '@/features/field-view/components/field-visits-tab';

export function FieldViewPage({ farmerId, fieldId }: { farmerId: string; fieldId: string }) {
  const router = useRouter();
  const navigate = useNavigate();
  const canGoBack = useCanGoBack();
  const { data: field, isPending, isError } = useField(fieldId);
  const survey = field?.geoLocation ? getFieldSurvey(field.geoLocation) : null;
  const missing = !isPending && (isError || !field);
  const [tab, setTab] = useState('activities');

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="-ml-2 w-fit text-muted-foreground hover:text-foreground"
        onClick={() => {
          if (canGoBack) {
            router.history.back();
            return;
          }
          void navigate({ to: '/farmers/$id', params: { id: farmerId } });
        }}
      >
        <ArrowLeft className="size-4" />
        Back
      </Button>
      {isPending ? <Skeleton className="h-[70vh] min-h-80 w-full rounded-xl" /> : null}
      {missing ? (
        <p className="text-sm text-muted-foreground">This field could not be found.</p>
      ) : null}
      {field ? (
        <>
          <div className="relative h-[70vh] min-h-80">
            {survey ? (
              <FieldPlotMap
                boundary={survey.boundary}
                interactive
                zoomControlPosition="bottomright"
                className="h-full w-full rounded-xl"
                label={`Map of ${field.name}`}
              />
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl bg-muted px-4 text-center text-sm text-muted-foreground">
                No plot boundary
              </div>
            )}
            <FieldMapDetailsCard field={field} survey={survey} />
          </div>
          <Tabs value={tab} onValueChange={setTab} className="w-full">
            <TabsList className="w-full">
              <TabsTrigger value="activities">Field Activities</TabsTrigger>
              <TabsTrigger value="visits">Field Visits</TabsTrigger>
            </TabsList>
            <TabsContent value="activities">
              <FieldActivitiesTab fieldId={field.id} fieldAcres={field.acres} />
            </TabsContent>
            <TabsContent value="visits">
              {tab === 'visits' ? <FieldVisitsTab fieldId={field.id} /> : null}
            </TabsContent>
          </Tabs>
        </>
      ) : null}
    </div>
  );
}
