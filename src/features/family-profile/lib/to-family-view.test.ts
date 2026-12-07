import { describe, expect, it } from 'vitest';
import { toFamilyView } from '@/features/family-profile/lib/to-family-view';
import type { ApiFamilyProfile } from '@/features/family-profile/types';
import type {
  ApiFarmerProfile,
  ProfileDispatch,
  ProfileDispatchStop,
} from '@/features/farmer-profile/types';

const place = (id: string, name: string) => ({
  id,
  name,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

function member(id: string, overrides: Partial<ApiFarmerProfile> = {}): ApiFarmerProfile {
  return {
    id,
    name: `Farmer ${id}`,
    accountNumber: `acc-${id}`,
    mobileNumber: `98${id}`,
    aadharNumber: null,
    panNumber: null,
    bankName: 'SBI',
    bankAccountNumber: '1',
    ifscCode: 'SBIN0001234',
    accountType: 'FAMILY_MEMBER',
    status: 'ACTIVE',
    stationId: 'station-1',
    villageId: null,
    postOfficeId: null,
    policeStationId: null,
    districtId: null,
    stateId: null,
    pincodeId: null,
    familyId: 'family-1',
    createdAt: '2026-10-01T06:00:00.000Z',
    updatedAt: '2026-10-01T06:00:00.000Z',
    family: { id: 'family-1', name: 'Kumar Family', accountNumber: '5001' },
    state: null,
    district: null,
    station: place('station-1', 'Station A'),
    policeStation: null,
    pincode: null,
    postOffice: null,
    village: null,
    seedContracts: [],
    requisitions: [],
    dispatches: [],
    fields: [],
    ...overrides,
  };
}

function family(members: ApiFarmerProfile[]): ApiFamilyProfile {
  return {
    id: 'family-1',
    name: 'Kumar Family',
    accountNumber: '5001',
    stationId: 'station-1',
    createdAt: '2026-10-01T06:00:00.000Z',
    updatedAt: '2026-10-01T06:00:00.000Z',
    station: place('station-1', 'Station A'),
    members,
  };
}

const contract = (id: string, farmerId: string, varietyName: string) => ({
  id,
  farmerId,
  varietyId: `variety-${varietyName}`,
  expectedSizeId: null,
  status: 'APPROVED' as const,
  requestedBags: 40,
  requestedAcres: null,
  fulfilledBags: 0,
  fulfilledAcres: '0.00',
  requisitionDate: null,
  contractDate: '2026-11-15T00:00:00.000Z',
  engContractUrl: null,
  hindiContractUrl: null,
  remarks: null,
  createdBy: { id: 'user-1', name: 'User One', email: 'user@example.com' },
  createdAt: '2026-11-15T06:00:00.000Z',
  updatedAt: '2026-11-15T06:00:00.000Z',
  variety: { id: `variety-${varietyName}`, name: varietyName },
  expectedSize: null,
});

const stop = (id: string, contractId: string, bags: number): ProfileDispatchStop => ({
  id,
  dispatchId: 'truck-1',
  contractId,
  requisitionId: null,
  status: 'RECEIVED',
  otpSentAt: null,
  otpVerifiedAt: null,
  receivedAt: null,
  receivedById: null,
  requisition: null,
  sizeLines: [
    {
      id: `${id}-line`,
      bagQuantity: bags,
      facility: { id: 'f1', name: 'Cold Store 1' },
      size: { id: 's1', name: 'Seed' },
      generation: { id: 'g1', name: 'G3' },
    },
  ],
});

const dispatch = (
  id: string,
  dispatchDate: string | null,
  stops: ProfileDispatchStop[],
): ProfileDispatch => ({
  id,
  toLocation: 'Station A',
  status: 'DELIVERED',
  dispatchDate,
  truckNumber: 'PB10AB1234',
  driverMobile: null,
  manualGatePassNumber: null,
  weightSlipNumber: null,
  grossWeight: null,
  tareWeight: null,
  netWeight: null,
  remarks: null,
  createdById: null,
  createdAt: '2026-12-02T04:30:00.000Z',
  updatedAt: '2026-12-02T04:30:00.000Z',
  stops,
});

const field = (id: string, farmerId: string, acres: string) => ({
  id,
  farmerId,
  name: id,
  geoLocation: null,
  acres,
  assignedOfficerId: 'officer-1',
  createdAt: '2026-10-18T18:30:00.000Z',
  updatedAt: '2026-10-18T18:30:00.000Z',
  assignedOfficer: null,
});

describe('toFamilyView', () => {
  it('handles a family whose members have no records', () => {
    const view = toFamilyView(
      family([member('1', { accountType: 'FAMILY_PRIMARY' }), member('2')]),
    );

    expect(view.contracts).toEqual([]);
    expect(view.dispatches).toEqual([]);
    expect(view.fields).toEqual([]);
    expect(view.stats.contractLabel).toBe('—');
    expect(view.stats.fieldAcres).toBe('0.00');
    expect(view.family.memberCount).toBe(2);
  });

  it('keeps member order with the primary first and takes contact details from the primary', () => {
    const view = toFamilyView(
      family([
        member('1', { accountType: 'FAMILY_PRIMARY', village: place('v1', 'Village A') }),
        member('2'),
      ]),
    );

    expect(view.members.map((row) => row.id)).toEqual(['1', '2']);
    expect(view.members[0]?.accountTypeLabel).toBe('Family primary');
    expect(view.family.mobileNumber).toBe('981');
    expect(view.family.village).toBe('Village A');
    expect(view.family.station).toBe('Station A');
    expect(view.family.primaryName).toBe('Farmer 1');
  });

  it('combines contracts and fields, keeping each owner as the contract farmer', () => {
    const view = toFamilyView(
      family([
        member('1', {
          accountType: 'FAMILY_PRIMARY',
          seedContracts: [contract('c1', '1', 'Kufri Jyoti')],
          fields: [field('a', '1', '2.500')],
        }),
        member('2', {
          seedContracts: [contract('c2', '2', 'Kufri Jyoti'), contract('c3', '2', 'Lady Rosetta')],
          fields: [field('b', '2', '1.250')],
        }),
      ]),
    );

    expect(view.contracts.map((item) => [item.id, item.farmer.id])).toEqual([
      ['c1', '1'],
      ['c2', '2'],
      ['c3', '2'],
    ]);
    expect(view.stats.contractLabel).toBe('Kufri Jyoti · Lady Rosetta');
    expect(view.stats.fieldCount).toBe(2);
    expect(view.stats.fieldAcres).toBe('3.75');
  });

  it('merges a truck shared by two members into one dispatch and counts bags once', () => {
    const view = toFamilyView(
      family([
        member('1', {
          accountType: 'FAMILY_PRIMARY',
          seedContracts: [contract('c1', '1', 'Kufri Jyoti')],
          dispatches: [dispatch('truck-1', '2026-12-02T00:00:00.000Z', [stop('s1', 'c1', 20)])],
        }),
        member('2', {
          seedContracts: [contract('c2', '2', 'Kufri Jyoti')],
          dispatches: [dispatch('truck-1', '2026-12-02T00:00:00.000Z', [stop('s2', 'c2', 15)])],
        }),
      ]),
    );

    expect(view.dispatches).toHaveLength(1);
    expect(view.dispatches[0]?.dispatchRequisitions.map((item) => item.id)).toEqual(['s1', 's2']);
    expect(view.stats.dispatchCount).toBe(1);
    expect(view.stats.deliveredDispatchCount).toBe(1);
    expect(view.stats.bagsReceived).toBe(35);
  });

  it('sorts dispatches latest first with undated dispatches last', () => {
    const view = toFamilyView(
      family([
        member('1', {
          accountType: 'FAMILY_PRIMARY',
          seedContracts: [contract('c1', '1', 'Kufri Jyoti')],
          dispatches: [
            dispatch('old', '2026-11-01T00:00:00.000Z', [stop('s1', 'c1', 1)]),
            dispatch('undated', null, [stop('s2', 'c1', 1)]),
            dispatch('new', '2026-12-01T00:00:00.000Z', [stop('s3', 'c1', 1)]),
          ],
        }),
      ]),
    );

    expect(view.dispatches.map((item) => item.id)).toEqual(['new', 'old', 'undated']);
  });

  it('sums requisition counts across members', () => {
    const requisition = (id: string, contractId: string, status: 'APPROVED' | 'PENDING') => ({
      id,
      contractId,
      deliveryDate: '2026-12-01T00:00:00.000Z',
      acres: null,
      bags: 20,
      status,
      approvedById: null,
      rejectedById: null,
      rejectionRemarks: null,
      approvedAt: null,
      rejectedAt: null,
      createdAt: '2026-11-24T08:00:00.000Z',
    });
    const view = toFamilyView(
      family([
        member('1', {
          accountType: 'FAMILY_PRIMARY',
          seedContracts: [contract('c1', '1', 'Kufri Jyoti')],
          requisitions: [requisition('r1', 'c1', 'APPROVED'), requisition('r2', 'c1', 'PENDING')],
        }),
        member('2', {
          seedContracts: [contract('c2', '2', 'Kufri Jyoti')],
          requisitions: [requisition('r3', 'c2', 'APPROVED')],
        }),
      ]),
    );

    expect(view.stats.requisitionCount).toBe(3);
    expect(view.stats.approvedRequisitionCount).toBe(2);
  });
});
