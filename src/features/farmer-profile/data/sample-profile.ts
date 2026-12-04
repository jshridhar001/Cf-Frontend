import type { SeedContract } from '@/features/seed-contract/types';
import type { SeedDispatch } from '@/features/seed-dispatch/types';
import type { FarmerStockSummary } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/lib/pivot-farmer-stock';
import type { FarmerField } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/types';

const createdAt = '2026-09-27T05:34:00.000Z';
const updatedAt = '2026-10-02T07:49:00.000Z';

export const SAMPLE_FARMER = {
  id: 'farmer-ajit',
  name: 'Ajit Singh Punia S/O Harkewal Singh',
  accountNumber: 'CF-2026-018',
  mobileNumber: '9639400000',
  aadharNumber: '411429932657',
  panNumber: 'BVXPS8588N',
  station: 'Bazpur',
  village: 'Rajpur No 1',
  family: 'Ajit Singh Family',
  accountType: 'Family primary',
};

const farmer = {
  id: SAMPLE_FARMER.id,
  name: SAMPLE_FARMER.name,
  station: { id: 'station-bazpur', name: SAMPLE_FARMER.station },
  family: { id: 'family-ajit', name: SAMPLE_FARMER.family },
};

const ladyRosetta = { id: 'variety-lr', name: 'Lady Rosetta' };
const kufriJyoti = { id: 'variety-kj', name: 'Kufri Jyoti' };
const seedSize = { id: 'size-seed', name: 'Seed' };

export const SAMPLE_CONTRACTS: SeedContract[] = [
  {
    id: 'contract-lr',
    status: 'APPROVED',
    requestedBags: 80,
    requestedAcres: '4.50',
    fulfilledBags: 40,
    fulfilledAcres: '2.00',
    requisitionDate: '2026-10-01',
    contractDate: '2026-09-28',
    engContractUrl: null,
    hindiContractUrl: null,
    remarks: 'Main season contract',
    createdById: 'user-1',
    createdAt,
    updatedAt,
    farmer,
    variety: ladyRosetta,
    expectedSize: seedSize,
    requisitions: [
      {
        id: 'requisition-lr-1',
        contractId: 'contract-lr',
        deliveryDate: '2026-10-12',
        acres: '2.00',
        bags: 40,
        status: 'APPROVED',
        approvedById: 'user-1',
        rejectedById: null,
        rejectionRemarks: null,
        approvedAt: '2026-10-02T07:49:00.000Z',
        rejectedAt: null,
        createdAt: '2026-10-01T04:15:00.000Z',
      },
    ],
  },
  {
    id: 'contract-kj',
    status: 'PENDING',
    requestedBags: 30,
    requestedAcres: '1.50',
    fulfilledBags: 0,
    fulfilledAcres: '0.00',
    requisitionDate: null,
    contractDate: '2026-10-04',
    engContractUrl: null,
    hindiContractUrl: null,
    remarks: null,
    createdById: 'user-1',
    createdAt: '2026-10-04T06:00:00.000Z',
    updatedAt: '2026-10-04T06:00:00.000Z',
    farmer,
    variety: kufriJyoti,
    expectedSize: seedSize,
    requisitions: [],
  },
];

const ladyRosettaContract = SAMPLE_CONTRACTS[0];

export const SAMPLE_DISPATCHES: SeedDispatch[] = [
  {
    id: 'dispatch-1',
    toLocation: 'Bazpur',
    status: 'DELIVERED',
    dispatchDate: '2026-10-12',
    truckNumber: 'UP32AB1234',
    driverMobile: '9810011122',
    manualGatePassNumber: 'GP-1042',
    weightSlipNumber: 'WS-88',
    grossWeight: '4200',
    tareWeight: '1800',
    netWeight: '2400',
    remarks: null,
    createdById: 'user-1',
    createdAt: '2026-10-12T03:20:00.000Z',
    updatedAt: '2026-10-12T09:10:00.000Z',
    dispatchRequisitions: [
      {
        id: 'stop-1',
        status: 'RECEIVED',
        otpSentAt: '2026-10-12T08:00:00.000Z',
        otpVerifiedAt: '2026-10-12T08:20:00.000Z',
        receivedAt: '2026-10-12T09:10:00.000Z',
        receivedById: 'user-1',
        contract: {
          id: ladyRosettaContract.id,
          status: ladyRosettaContract.status,
          requestedBags: ladyRosettaContract.requestedBags,
          requestedAcres: ladyRosettaContract.requestedAcres,
          fulfilledBags: ladyRosettaContract.fulfilledBags,
          fulfilledAcres: ladyRosettaContract.fulfilledAcres,
          requisitionDate: ladyRosettaContract.requisitionDate,
          contractDate: ladyRosettaContract.contractDate,
          engContractUrl: ladyRosettaContract.engContractUrl,
          hindiContractUrl: ladyRosettaContract.hindiContractUrl,
          remarks: ladyRosettaContract.remarks,
          createdById: ladyRosettaContract.createdById,
          createdAt: ladyRosettaContract.createdAt,
          updatedAt: ladyRosettaContract.updatedAt,
          farmer,
          variety: ladyRosetta,
          expectedSize: seedSize,
        },
        requisition: ladyRosettaContract.requisitions[0] ?? null,
        sizeLines: [
          {
            id: 'line-1',
            bagQuantity: 40,
            facility: { id: 'facility-1', name: 'Bazpur Cold Store' },
            size: seedSize,
            generation: { id: 'gen-g3', name: 'G3' },
          },
        ],
      },
    ],
  },
  {
    id: 'dispatch-2',
    toLocation: 'Bazpur',
    status: 'IN_TRANSIT',
    dispatchDate: '2026-10-18',
    truckNumber: 'UK06CD9081',
    driverMobile: '9898981212',
    manualGatePassNumber: 'GP-1108',
    weightSlipNumber: null,
    grossWeight: null,
    tareWeight: null,
    netWeight: '1200',
    remarks: null,
    createdById: 'user-1',
    createdAt: '2026-10-18T02:40:00.000Z',
    updatedAt: '2026-10-18T02:40:00.000Z',
    dispatchRequisitions: [
      {
        id: 'stop-2',
        status: 'PENDING',
        otpSentAt: null,
        otpVerifiedAt: null,
        receivedAt: null,
        receivedById: null,
        contract: {
          id: ladyRosettaContract.id,
          status: ladyRosettaContract.status,
          requestedBags: ladyRosettaContract.requestedBags,
          requestedAcres: ladyRosettaContract.requestedAcres,
          fulfilledBags: ladyRosettaContract.fulfilledBags,
          fulfilledAcres: ladyRosettaContract.fulfilledAcres,
          requisitionDate: ladyRosettaContract.requisitionDate,
          contractDate: ladyRosettaContract.contractDate,
          engContractUrl: ladyRosettaContract.engContractUrl,
          hindiContractUrl: ladyRosettaContract.hindiContractUrl,
          remarks: ladyRosettaContract.remarks,
          createdById: ladyRosettaContract.createdById,
          createdAt: ladyRosettaContract.createdAt,
          updatedAt: ladyRosettaContract.updatedAt,
          farmer,
          variety: ladyRosetta,
          expectedSize: seedSize,
        },
        requisition: null,
        sizeLines: [
          {
            id: 'line-2',
            bagQuantity: 20,
            facility: { id: 'facility-1', name: 'Bazpur Cold Store' },
            size: { id: 'size-goli', name: 'Goli' },
            generation: { id: 'gen-g2', name: 'G2' },
          },
        ],
      },
    ],
  },
];

export const SAMPLE_STOCK: FarmerStockSummary = {
  sizes: [
    { key: 'goli', name: 'Goli' },
    { key: 'seed', name: 'Seed' },
  ],
  rows: [
    {
      varietyId: ladyRosetta.id,
      varietyName: ladyRosetta.name,
      bagsBySizeKey: { goli: 12, seed: 40 },
      total: 52,
    },
    {
      varietyId: kufriJyoti.id,
      varietyName: kufriJyoti.name,
      bagsBySizeKey: { goli: 0, seed: 18 },
      total: 18,
    },
  ],
  columnTotals: { goli: 12, seed: 58 },
  grandTotal: 70,
};

function fieldPolygon(offset: number) {
  const lng = 79.85 + offset;
  const lat = 29.16;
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
              [lng, lat],
              [lng + 0.002, lat],
              [lng + 0.002, lat + 0.0015],
              [lng, lat + 0.0015],
              [lng, lat],
            ],
          ],
        },
      },
    ],
  });
}

export const SAMPLE_FIELDS: FarmerField[] = [
  {
    id: 'field-1',
    farmerId: SAMPLE_FARMER.id,
    name: 'North plot',
    geoLocation: fieldPolygon(0),
    acres: '2.40',
    assignedOfficerId: 'officer-1',
    createdAt,
    updatedAt,
  },
  {
    id: 'field-2',
    farmerId: SAMPLE_FARMER.id,
    name: 'Canal plot',
    geoLocation: fieldPolygon(0.004),
    acres: '1.80',
    assignedOfficerId: 'officer-1',
    createdAt,
    updatedAt,
  },
];

export function sampleRequisitionCount() {
  return SAMPLE_CONTRACTS.reduce((total, contract) => total + contract.requisitions.length, 0);
}

export function sampleApprovedRequisitionCount() {
  return SAMPLE_CONTRACTS.reduce(
    (total, contract) =>
      total +
      contract.requisitions.filter((requisition) => requisition.status === 'APPROVED').length,
    0,
  );
}

export function sampleBagsReceived() {
  return SAMPLE_DISPATCHES.reduce(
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

export function sampleDeliveredDispatchCount() {
  return SAMPLE_DISPATCHES.filter((dispatch) => dispatch.status === 'DELIVERED').length;
}

export function sampleFieldAcres() {
  const cents = SAMPLE_FIELDS.reduce((total, field) => {
    const value = Number(field.acres);
    if (!Number.isFinite(value)) return total;
    return total + Math.round(value * 100);
  }, 0);
  return (cents / 100).toFixed(2);
}

export function sampleContractLabel() {
  const names = SAMPLE_CONTRACTS.map((contract) => contract.variety.name);
  return names.length > 0 ? names.join(' · ') : '—';
}
