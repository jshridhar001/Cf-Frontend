import { describe, expect, it } from 'vitest';
import { toFarmerProfileView } from '@/features/farmer-profile/lib/to-profile-view';
import type { ApiFarmerProfile } from '@/features/farmer-profile/types';

const place = (id: string, name: string) => ({
  id,
  name,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
});

function profile(overrides: Partial<ApiFarmerProfile> = {}): ApiFarmerProfile {
  return {
    id: 'farmer-1',
    name: 'Ramesh Kumar',
    accountNumber: '10021',
    mobileNumber: '9812345678',
    aadharNumber: '123412341234',
    panNumber: null,
    bankName: 'State Bank of India',
    bankAccountNumber: '30123456789',
    ifscCode: 'SBIN0001234',
    accountType: 'INDIVIDUAL',
    status: 'ACTIVE',
    stationId: 'station-1',
    villageId: 'village-1',
    postOfficeId: null,
    policeStationId: null,
    districtId: null,
    stateId: null,
    pincodeId: null,
    familyId: null,
    createdAt: '2026-10-01T06:00:00.000Z',
    updatedAt: '2026-10-01T06:00:00.000Z',
    family: null,
    state: null,
    district: null,
    station: place('station-1', 'Station A'),
    policeStation: null,
    pincode: null,
    postOffice: null,
    village: place('village-1', 'Village A'),
    seedContracts: [],
    requisitions: [],
    dispatches: [],
    fields: [],
    ...overrides,
  };
}

const contract = (id: string, varietyName: string) => ({
  id,
  farmerId: 'farmer-1',
  varietyId: `variety-${id}`,
  expectedSizeId: 'size-1',
  status: 'APPROVED' as const,
  requestedBags: 40,
  requestedAcres: null,
  fulfilledBags: 20,
  fulfilledAcres: '0.00',
  requisitionDate: '2026-11-20T00:00:00.000Z',
  contractDate: '2026-11-15T00:00:00.000Z',
  engContractUrl: null,
  hindiContractUrl: null,
  remarks: null,
  createdBy: { id: 'user-1', name: 'User One', email: 'user@example.com' },
  createdAt: '2026-11-15T06:00:00.000Z',
  updatedAt: '2026-11-15T06:00:00.000Z',
  variety: { id: `variety-${id}`, name: varietyName },
  expectedSize: { id: 'size-1', name: 'Small', seedBagsPerAcre: 8 },
});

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

const stop = (
  id: string,
  contractId: string,
  status: 'PENDING' | 'RECEIVED',
  requisitionId: string | null,
  bags: number,
) => ({
  id,
  dispatchId: 'dispatch-1',
  contractId,
  requisitionId,
  status,
  otpSentAt: null,
  otpVerifiedAt: null,
  receivedAt: null,
  receivedById: null,
  requisition: null,
  sizeLines: [
    {
      id: `${id}-line`,
      bagQuantity: bags,
      facility: { id: 'facility-1', name: 'Cold Store 1' },
      size: { id: 'size-1', name: 'Small', seedBagsPerAcre: 8 },
      generation: { id: 'gen-1', name: 'G3' },
    },
  ],
});

const dispatch = (stops: ReturnType<typeof stop>[], status: 'IN_TRANSIT' | 'DELIVERED') => ({
  id: 'dispatch-1',
  toLocation: 'Station A',
  status,
  dispatchDate: '2026-12-02T00:00:00.000Z',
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

describe('toFarmerProfileView', () => {
  it('returns empty collections and zero stats for a farmer with no related rows', () => {
    const view = toFarmerProfileView(profile());

    expect(view.contracts).toEqual([]);
    expect(view.dispatches).toEqual([]);
    expect(view.fields).toEqual([]);
    expect(view.stats).toEqual({
      contractedAcres: '0.00',
      contractedExtraBags: 0,
      requisitionedAcres: '0.00',
      requisitionedExtraBags: 0,
      dispatchedBags: 0,
      inTransitBags: 0,
      receivedBags: 0,
      bagsReceived: 0,
      requisitionCount: 0,
      approvedRequisitionCount: 0,
      dispatchCount: 0,
      deliveredDispatchCount: 0,
      fieldCount: 0,
      fieldAcres: '0.00',
      contractLabel: '—',
    });
  });

  it('keeps unset address links and family as null', () => {
    const view = toFarmerProfileView(profile({ village: null }));

    expect(view.farmer.village).toBeNull();
    expect(view.farmer.family).toBeNull();
    expect(view.farmer.station).toBe('Station A');
    expect(view.farmer.accountTypeLabel).toBe('Individual');
  });

  it('attaches the farmer and groups requisitions under their contract', () => {
    const view = toFarmerProfileView(
      profile({
        family: { id: 'family-1', name: 'Kumar Family', accountNumber: 'F-1' },
        seedContracts: [contract('c1', 'Kufri Jyoti'), contract('c2', 'Lady Rosetta')],
        requisitions: [
          requisition('r1', 'c1', 'APPROVED'),
          requisition('r2', 'c1', 'PENDING'),
          requisition('r3', 'c2', 'APPROVED'),
        ],
      }),
    );

    const [first, second] = view.contracts;
    expect(first?.farmer).toEqual({
      id: 'farmer-1',
      name: 'Ramesh Kumar',
      station: { id: 'station-1', name: 'Station A' },
      family: { id: 'family-1', name: 'Kumar Family' },
    });
    expect(first?.requisitions.map((item) => item.id)).toEqual(['r1', 'r2']);
    expect(second?.requisitions.map((item) => item.id)).toEqual(['r3']);
    expect(view.stats.requisitionCount).toBe(3);
    expect(view.stats.approvedRequisitionCount).toBe(2);
    expect(view.stats.contractedExtraBags).toBe(80);
    expect(view.stats.requisitionedExtraBags).toBe(60);
    expect(view.stats.contractLabel).toBe('Kufri Jyoti · Lady Rosetta');
  });

  it('links each dispatch stop to its contract and requisition', () => {
    const view = toFarmerProfileView(
      profile({
        seedContracts: [contract('c1', 'Kufri Jyoti')],
        requisitions: [requisition('r1', 'c1', 'APPROVED')],
        dispatches: [dispatch([stop('s1', 'c1', 'RECEIVED', 'r1', 20)], 'DELIVERED')],
      }),
    );

    const [mapped] = view.dispatches;
    const [mappedStop] = mapped?.dispatchRequisitions ?? [];
    expect(mappedStop?.contract.id).toBe('c1');
    expect(mappedStop?.contract.farmer.name).toBe('Ramesh Kumar');
    expect(mappedStop?.requisition?.id).toBe('r1');
    expect(mappedStop?.requisition?.approvedById).toBeNull();
  });

  it('counts only received stops in bags received and drops stops without a contract', () => {
    const view = toFarmerProfileView(
      profile({
        seedContracts: [contract('c1', 'Kufri Jyoti')],
        dispatches: [
          dispatch(
            [
              stop('s1', 'c1', 'RECEIVED', null, 20),
              stop('s2', 'c1', 'PENDING', null, 15),
              stop('s3', 'missing-contract', 'RECEIVED', null, 99),
            ],
            'IN_TRANSIT',
          ),
        ],
      }),
    );

    expect(view.dispatches[0]?.dispatchRequisitions).toHaveLength(2);
    expect(view.stats.bagsReceived).toBe(20);
    expect(view.stats.receivedBags).toBe(20);
    expect(view.stats.inTransitBags).toBe(15);
    expect(view.stats.dispatchedBags).toBe(35);
    expect(view.stats.dispatchCount).toBe(1);
    expect(view.stats.deliveredDispatchCount).toBe(0);
  });

  it('splits contracted and requisitioned acres from extra bags and skips rejected rows', () => {
    const acreContract = {
      ...contract('c-acre', 'Kufri Chipsona'),
      requestedBags: null,
      requestedAcres: '5.50',
    };
    const rejectedContract = {
      ...contract('c-rejected', 'Rejected Variety'),
      status: 'REJECTED' as const,
      requestedBags: 100,
    };
    const rejectedRequisition = {
      ...requisition('r-rejected', 'c1', 'APPROVED'),
      status: 'REJECTED' as const,
      bags: 50,
    };
    const acreRequisition = {
      ...requisition('r-acre', 'c-acre', 'APPROVED'),
      bags: null,
      acres: '2.25',
    };

    const view = toFarmerProfileView(
      profile({
        seedContracts: [contract('c1', 'Kufri Jyoti'), acreContract, rejectedContract],
        requisitions: [
          requisition('r1', 'c1', 'APPROVED'),
          rejectedRequisition,
          acreRequisition,
        ],
      }),
    );

    expect(view.stats.contractedAcres).toBe('5.50');
    expect(view.stats.contractedExtraBags).toBe(40);
    expect(view.stats.requisitionedAcres).toBe('2.25');
    expect(view.stats.requisitionedExtraBags).toBe(20);
  });

  it('sums field acres to two decimals', () => {
    const field = (id: string, acres: string) => ({
      id,
      farmerId: 'farmer-1',
      name: id,
      geoLocation: null,
      acres,
      assignedOfficerId: 'officer-1',
      createdAt: '2026-10-18T18:30:00.000Z',
      updatedAt: '2026-10-18T18:30:00.000Z',
      assignedOfficer: null,
    });
    const view = toFarmerProfileView(
      profile({ fields: [field('a', '2.500'), field('b', '1.250')] }),
    );

    expect(view.stats.fieldCount).toBe(2);
    expect(view.stats.fieldAcres).toBe('3.75');
  });
});
