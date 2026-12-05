import type { ReactNode } from 'react';
import {
  fieldHasActivity,
  formatFieldDateRange,
} from '@/features/field-operations/fields/lib/format-field';
import type {
  FieldMaster,
  FieldMasterStripTest,
  FieldMasterTuberRecord,
} from '@/features/field-operations/fields/types';
import { SeedContractStatusBadge } from '@/features/seed-contract/components/data-entries/contract-cells';
import { formatUpTo2Decimals } from '@/lib/format-number';

function ActivityGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-medium">{title}</h3>
      <ul className="flex flex-col gap-2">{children}</ul>
    </section>
  );
}

function ActivityCard({ children }: { children: ReactNode }) {
  return (
    <li className="flex flex-col gap-1 rounded-xl border bg-background p-3 text-sm">{children}</li>
  );
}

function formatTuberRecords(records: FieldMasterTuberRecord[]) {
  if (records.length === 0) return null;
  return records
    .map(
      (record) =>
        `${formatUpTo2Decimals(record.quantity)} ${record.tuberSize.name} · ${formatUpTo2Decimals(record.weightKg)} kg`,
    )
    .join(', ');
}

function StripTestLine({ strip }: { strip: FieldMasterStripTest }) {
  const dates = formatFieldDateRange(strip.startDate, strip.endDate);
  const tubers = formatTuberRecords(strip.tuberRecords);
  const stems =
    strip.stemsPerPlant == null
      ? null
      : `${formatUpTo2Decimals(strip.stemsPerPlant)} stems per plant`;

  return (
    <div className="flex flex-col gap-0.5 border-t pt-2 first:border-0 first:pt-0">
      <span className="font-medium">{dates ?? '—'}</span>
      <span className="text-muted-foreground">
        {formatUpTo2Decimals(strip.stripLength)} × {formatUpTo2Decimals(strip.stripWidth)} ·{' '}
        {strip.numberOfPlants} plants
        {stems ? ` · ${stems}` : ''}
      </span>
      {tubers ? <span className="text-muted-foreground">{tubers}</span> : null}
      {strip.remarks ? <span>{strip.remarks}</span> : null}
    </div>
  );
}

function StripTestSection({
  field,
  type,
  title,
}: {
  field: FieldMaster;
  type: FieldMasterStripTest['type'];
  title: string;
}) {
  const groups = field.stripTestGroups
    .map((group) => ({
      ...group,
      stripTests: group.stripTests.filter((strip) => strip.type === type),
    }))
    .filter((group) => group.stripTests.length > 0);

  if (groups.length === 0) return null;

  return (
    <ActivityGroup title={title}>
      {groups.map((group) => (
        <ActivityCard key={group.id}>
          <span className="font-medium">{group.name}</span>
          {group.stripTests.map((strip) => (
            <StripTestLine key={strip.id} strip={strip} />
          ))}
        </ActivityCard>
      ))}
    </ActivityGroup>
  );
}

export function FieldActivities({ field }: { field: FieldMaster }) {
  if (!fieldHasActivity(field)) {
    return <p className="text-sm text-muted-foreground">This field has no activity yet.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {field.plantations.length > 0 ? (
        <ActivityGroup title="Plantations">
          {field.plantations.map((plantation) => {
            const dates = formatFieldDateRange(plantation.startDate, plantation.endDate);
            return (
              <ActivityCard key={plantation.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">
                    {plantation.variety.name} · {plantation.size.name}
                  </span>
                  {plantation.contract ? (
                    <SeedContractStatusBadge status={plantation.contract.status} />
                  ) : null}
                </div>
                <span className="text-muted-foreground">
                  {plantation.bagCount} bags · {formatUpTo2Decimals(plantation.acresPlanted)} acres
                  {dates ? ` · ${dates}` : ''}
                </span>
                {plantation.remarks ? <span>{plantation.remarks}</span> : null}
              </ActivityCard>
            );
          })}
        </ActivityGroup>
      ) : null}

      {field.irrigations.length > 0 ? (
        <ActivityGroup title="Irrigations">
          {field.irrigations.map((irrigation) => {
            const dates = formatFieldDateRange(irrigation.startDate, irrigation.endDate);
            return (
              <ActivityCard key={irrigation.id}>
                <span className="font-medium">Cycle {irrigation.cycleNumber}</span>
                {dates ? <span className="text-muted-foreground">{dates}</span> : null}
                {irrigation.remarks ? <span>{irrigation.remarks}</span> : null}
              </ActivityCard>
            );
          })}
        </ActivityGroup>
      ) : null}

      {field.dehaulmings.length > 0 ? (
        <ActivityGroup title="Dehaulmings">
          {field.dehaulmings.map((dehaulming) => {
            const dates = formatFieldDateRange(dehaulming.startDate, dehaulming.endDate);
            return (
              <ActivityCard key={dehaulming.id}>
                <span className="font-medium">{dates ?? '—'}</span>
                {dehaulming.remarks ? <span>{dehaulming.remarks}</span> : null}
              </ActivityCard>
            );
          })}
        </ActivityGroup>
      ) : null}

      {field.rougings.length > 0 ? (
        <ActivityGroup title="Rougings">
          {field.rougings.map((rouging) => {
            const dates = formatFieldDateRange(rouging.startDate, rouging.endDate);
            const removed = [
              rouging.virusInfectedPlantsRemoved
                ? `${formatUpTo2Decimals(rouging.virusInfectedPlantsRemoved)} virus-infected plants`
                : null,
              rouging.offVarietyTypeRemoval
                ? `${formatUpTo2Decimals(rouging.offVarietyTypeRemoval)} off-variety plants`
                : null,
            ]
              .filter(Boolean)
              .join(' · ');

            return (
              <ActivityCard key={rouging.id}>
                <span className="font-medium">{dates ?? '—'}</span>
                {removed ? <span className="text-muted-foreground">{removed}</span> : null}
                {rouging.remarks ? <span>{rouging.remarks}</span> : null}
              </ActivityCard>
            );
          })}
        </ActivityGroup>
      ) : null}

      <StripTestSection field={field} type="PRE_DEHAULMING" title="Strip test pre-dehaulming" />
      <StripTestSection field={field} type="POST_DEHAULMING" title="Strip test post-dehaulming" />

      {field.fieldVisits.length > 0 ? (
        <ActivityGroup title="Field visits">
          {field.fieldVisits.map((visit) => {
            const dates = formatFieldDateRange(visit.startDate, visit.endDate);
            return (
              <ActivityCard key={visit.id}>
                <span className="font-medium">{dates ?? '—'}</span>
                {visit.observations ? <span>{visit.observations}</span> : null}
              </ActivityCard>
            );
          })}
        </ActivityGroup>
      ) : null}
    </div>
  );
}
