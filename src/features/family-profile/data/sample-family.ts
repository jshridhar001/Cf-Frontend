import {
  SAMPLE_CONTRACTS,
  SAMPLE_DISPATCHES,
  SAMPLE_FARMER,
  SAMPLE_FIELDS,
  SAMPLE_STOCK,
} from '@/features/farmer-profile/data/sample-profile';
import type { SeedContract } from '@/features/seed-contract/types';
import type { SeedDispatch } from '@/features/seed-dispatch/types';
import type { FarmerStockSummary } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/lib/pivot-farmer-stock';
import type { FarmerField } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/types';

const createdAt = '2026-09-27T05:34:00.000Z';
const updatedAt = '2026-10-08T04:20:00.000Z';

export const SAMPLE_FAMILY = {
  id: 'family-ajit',
  name: 'Ajit Singh Family',
  accountNumber: 'CF-FAM-018',
  mobileNumber: SAMPLE_FARMER.mobileNumber,
  station: SAMPLE_FARMER.station,
  village: SAMPLE_FARMER.village,
};

export const FAMILY_MEMBERS = [
  {
    id: SAMPLE_FARMER.id,
    name: SAMPLE_FARMER.name,
    accountNumber: SAMPLE_FARMER.accountNumber,
    mobileNumber: SAMPLE_FARMER.mobileNumber,
    accountType: SAMPLE_FARMER.accountType,
    station: SAMPLE_FARMER.station,
  },
  {
    id: 'farmer-sukh',
    name: 'Sukhman Singh Punia S/O Ajit Singh Punia',
    accountNumber: 'CF-2026-019',
    mobileNumber: '9811122233',
    accountType: 'Family member',
    station: SAMPLE_FARMER.station,
  },
] as const;

const sukhman = FAMILY_MEMBERS[1];
const sukhmanFarmer = {
  id: sukhman.id,
  name: sukhman.name,
  station: { id: 'station-bazpur', name: sukhman.station },
  family: { id: SAMPLE_FAMILY.id, name: SAMPLE_FAMILY.name },
};
const kufriPukhraj = { id: 'variety-kp', name: 'Kufri Pukhraj' };
const seedSize = { id: 'size-seed', name: 'Seed' };

const memberContract: SeedContract = {
  id: 'contract-kp',
  status: 'APPROVED',
  requestedBags: 25,
  requestedAcres: '1.20',
  fulfilledBags: 15,
  fulfilledAcres: '0.70',
  requisitionDate: '2026-10-06',
  contractDate: '2026-10-05',
  engContractUrl: null,
  hindiContractUrl: null,
  remarks: 'Member contract',
  createdById: 'user-1',
  createdAt,
  updatedAt,
  farmer: sukhmanFarmer,
  variety: kufriPukhraj,
  expectedSize: seedSize,
  requisitions: [
    {
      id: 'requisition-kp-1',
      contractId: 'contract-kp',
      deliveryDate: '2026-10-16',
      acres: '0.70',
      bags: 15,
      status: 'APPROVED',
      approvedById: 'user-1',
      rejectedById: null,
      rejectionRemarks: null,
      approvedAt: '2026-10-07T06:10:00.000Z',
      rejectedAt: null,
      createdAt: '2026-10-06T05:00:00.000Z',
    },
  ],
};

const memberRequisition = memberContract.requisitions[0];

const memberDispatch: SeedDispatch = {
  id: 'dispatch-family-member',
  toLocation: SAMPLE_FAMILY.station,
  status: 'DELIVERED',
  dispatchDate: '2026-10-16',
  truckNumber: 'UK06EF2210',
  driverMobile: '9800012345',
  manualGatePassNumber: 'GP-1180',
  weightSlipNumber: 'WS-102',
  grossWeight: '2100',
  tareWeight: '1200',
  netWeight: '900',
  remarks: null,
  createdById: 'user-1',
  createdAt: '2026-10-16T03:00:00.000Z',
  updatedAt: '2026-10-16T08:40:00.000Z',
  dispatchRequisitions: [
    {
      id: 'stop-member',
      status: 'RECEIVED',
      otpSentAt: '2026-10-16T07:50:00.000Z',
      otpVerifiedAt: '2026-10-16T08:05:00.000Z',
      receivedAt: '2026-10-16T08:40:00.000Z',
      receivedById: 'user-1',
      contract: {
        id: memberContract.id,
        status: memberContract.status,
        requestedBags: memberContract.requestedBags,
        requestedAcres: memberContract.requestedAcres,
        fulfilledBags: memberContract.fulfilledBags,
        fulfilledAcres: memberContract.fulfilledAcres,
        requisitionDate: memberContract.requisitionDate,
        contractDate: memberContract.contractDate,
        engContractUrl: memberContract.engContractUrl,
        hindiContractUrl: memberContract.hindiContractUrl,
        remarks: memberContract.remarks,
        createdById: memberContract.createdById,
        createdAt: memberContract.createdAt,
        updatedAt: memberContract.updatedAt,
        farmer: sukhmanFarmer,
        variety: kufriPukhraj,
        expectedSize: seedSize,
      },
      requisition: memberRequisition ?? null,
      sizeLines: [
        {
          id: 'line-member',
          bagQuantity: 15,
          facility: { id: 'facility-1', name: 'Bazpur Cold Store' },
          size: seedSize,
          generation: { id: 'gen-g3', name: 'G3' },
        },
      ],
    },
  ],
};

function fieldPolygon() {
  return JSON.stringify({
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [79.858, 29.163],
              [79.86, 29.163],
              [79.86, 29.1644],
              [79.858, 29.1644],
              [79.858, 29.163],
            ],
          ],
        },
      },
    ],
  });
}

const memberField: FarmerField = {
  id: 'field-member',
  farmerId: sukhman.id,
  name: 'Home plot',
  geoLocation: fieldPolygon(),
  acres: '0.70',
  assignedOfficerId: 'officer-1',
  createdAt,
  updatedAt,
};

export const FAMILY_CONTRACTS: SeedContract[] = [...SAMPLE_CONTRACTS, memberContract];
export const FAMILY_DISPATCHES: SeedDispatch[] = [...SAMPLE_DISPATCHES, memberDispatch];
export const FAMILY_FIELDS: FarmerField[] = [...SAMPLE_FIELDS, memberField];

export const FAMILY_STOCK: FarmerStockSummary = {
  sizes: SAMPLE_STOCK.sizes,
  rows: [
    ...SAMPLE_STOCK.rows,
    {
      varietyId: kufriPukhraj.id,
      varietyName: kufriPukhraj.name,
      bagsBySizeKey: { goli: 0, seed: 15 },
      total: 15,
    },
  ],
  columnTotals: {
    goli: SAMPLE_STOCK.columnTotals.goli ?? 0,
    seed: (SAMPLE_STOCK.columnTotals.seed ?? 0) + 15,
  },
  grandTotal: SAMPLE_STOCK.grandTotal + 15,
};

export function familyRequisitionCount() {
  return FAMILY_CONTRACTS.reduce((total, contract) => total + contract.requisitions.length, 0);
}

export function familyApprovedRequisitionCount() {
  return FAMILY_CONTRACTS.reduce(
    (total, contract) =>
      total +
      contract.requisitions.filter((requisition) => requisition.status === 'APPROVED').length,
    0,
  );
}

export function familyBagsReceived() {
  return FAMILY_DISPATCHES.reduce(
    (total, dispatch) =>
      total +
      dispatch.dispatchRequisitions.reduce(
        (stopTotal, stop) =>
          stopTotal + stop.sizeLines.reduce((lineTotal, line) => lineTotal + line.bagQuantity, 0),
        0,
      ),
    0,
  );
}

export function familyDeliveredDispatchCount() {
  return FAMILY_DISPATCHES.filter((dispatch) => dispatch.status === 'DELIVERED').length;
}

export function familyFieldAcres() {
  const cents = FAMILY_FIELDS.reduce((total, field) => {
    const value = Number(field.acres);
    if (!Number.isFinite(value)) return total;
    return total + Math.round(value * 100);
  }, 0);
  return (cents / 100).toFixed(2);
}

export function familyContractLabel() {
  const names = [...new Set(FAMILY_CONTRACTS.map((contract) => contract.variety.name))];
  return names.length > 0 ? names.join(' · ') : '—';
}
