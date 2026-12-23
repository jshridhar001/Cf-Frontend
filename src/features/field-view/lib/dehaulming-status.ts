import type { Dehaulming } from '@/features/field-view/types/dehaulming';
import type { Plantation } from '@/features/field-view/types/plantation';
import type { StripTestGroup } from '@/features/field-view/types/strip-test';

type DehaulmingStatusInput = {
  plantations: Pick<Plantation, 'startDate'>[];
  stripTestGroups: {
    stripTests: Pick<StripTestGroup['stripTests'][number], 'type' | 'startDate'>[];
  }[];
  dehaulmings: Pick<Dehaulming, 'id' | 'startDate' | 'endDate'>[];
};

/** Where the field's current crop stands between the strip test and dehaulming. */
export function getDehaulmingStatus({
  plantations,
  stripTestGroups,
  dehaulmings,
}: DehaulmingStatusInput) {
  const cropStart =
    plantations
      .map((plantation) => plantation.startDate)
      .sort()
      .at(-1) ?? '';
  const hasPreStripTest = stripTestGroups.some((group) =>
    group.stripTests.some(
      (strip) => strip.type === 'PRE_DEHAULMING' && strip.startDate >= cropStart,
    ),
  );
  const current = dehaulmings.filter((dehaulming) => dehaulming.startDate >= cropStart);
  // Curing counts from the last dehaulming day, so only the latest pass sets the harvest date.
  const latest = current.reduce<(typeof current)[number] | null>(
    (last, dehaulming) => (last && last.endDate > dehaulming.endDate ? last : dehaulming),
    null,
  );

  return {
    hasPreStripTest,
    awaitingDehaulming: hasPreStripTest && latest == null,
    latestDehaulmingId: latest?.id ?? null,
  };
}
