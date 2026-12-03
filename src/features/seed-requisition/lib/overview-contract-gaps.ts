import type { SeedContract, SeedContractStatus } from '@/features/seed-contract/types';

export type RemainingContractRow = {
  id: string;
  farmerName: string;
  familyName: string | null;
  stationName: string;
  varietyName: string;
  contractedBags: number | null;
  requestedBags: number | null;
  remainingBags: number | null;
  contractedAcres: string | null;
  requestedAcres: string | null;
  remainingAcres: string | null;
};

export type ExtraBagRow = {
  id: string;
  farmerName: string;
  familyName: string | null;
  stationName: string;
  varietyName: string;
  requestedBags: number;
  contractedBags: number | null;
  contractedAcres: string | null;
  status: SeedContractStatus;
};

function acresToCents(value: string | null) {
  if (value == null) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return Math.round(parsed * 100);
}

function sumRequestedBags(contract: SeedContract) {
  return contract.requisitions.reduce((total, requisition) => total + (requisition.bags ?? 0), 0);
}

function sumRequestedAcresCents(contract: SeedContract) {
  return contract.requisitions.reduce((total, requisition) => {
    const cents = acresToCents(requisition.acres);
    return cents == null ? total : total + cents;
  }, 0);
}

function byFarmerThenVariety(
  left: { farmerName: string; varietyName: string },
  right: { farmerName: string; varietyName: string },
) {
  return (
    left.farmerName.localeCompare(right.farmerName) ||
    left.varietyName.localeCompare(right.varietyName)
  );
}

/** Contracts where the farmer asked for less than the contracted bags or acres. */
export function remainingContractRows(contracts: SeedContract[]): RemainingContractRow[] {
  const rows: RemainingContractRow[] = [];

  for (const contract of contracts) {
    const requestedBags = sumRequestedBags(contract);
    const requestedAcresCents = sumRequestedAcresCents(contract);
    const contractedAcresCents = acresToCents(contract.requestedAcres);
    const remainingBags =
      contract.requestedBags == null ? null : contract.requestedBags - requestedBags;
    const remainingAcres =
      contractedAcresCents == null
        ? null
        : ((contractedAcresCents - requestedAcresCents) / 100).toFixed(2);

    const bagsRemain = remainingBags != null && remainingBags > 0;
    const acresRemain = remainingAcres != null && Number(remainingAcres) > 0;
    if (!bagsRemain && !acresRemain) continue;

    rows.push({
      id: contract.id,
      farmerName: contract.farmer.name,
      familyName: contract.farmer.family?.name ?? null,
      stationName: contract.farmer.station.name,
      varietyName: contract.variety.name,
      contractedBags: contract.requestedBags,
      requestedBags: contract.requestedBags == null ? null : requestedBags,
      remainingBags,
      contractedAcres: contract.requestedAcres,
      requestedAcres: contractedAcresCents == null ? null : (requestedAcresCents / 100).toFixed(2),
      remainingAcres,
    });
  }

  return rows.sort(byFarmerThenVariety);
}

/** Every requisition that records bags. Those bags are extra seed sent to the farmer. */
export function extraBagRows(contracts: SeedContract[]): ExtraBagRow[] {
  return contracts
    .flatMap((contract) =>
      contract.requisitions.flatMap((requisition) => {
        if (requisition.bags == null) return [];
        return [
          {
            id: requisition.id,
            farmerName: contract.farmer.name,
            familyName: contract.farmer.family?.name ?? null,
            stationName: contract.farmer.station.name,
            varietyName: contract.variety.name,
            requestedBags: requisition.bags,
            contractedBags: contract.requestedBags,
            contractedAcres: contract.requestedAcres,
            status: requisition.status,
          },
        ];
      }),
    )
    .sort(byFarmerThenVariety);
}
