import { SAMPLE_FARMER, SAMPLE_FIELDS } from '@/features/farmer-profile/data/sample-profile';
import type { Dehaulming } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/dehaulming-types';
import type { FieldVisit } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/field-visit-types';
import type { Irrigation } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/irrigation-types';
import type { Plantation } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/plantation-types';
import type { Rouging } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/rouging-types';
import type { StripTestGroup } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/strip-test-types';
import type { FarmerField } from '@/legacy/features/farmers/farmer-profile/seed-and-fields-tab/types';

const northPlot = SAMPLE_FIELDS[0];
const createdAt = '2026-10-20T04:10:00.000Z';
const updatedAt = '2026-12-11T06:20:00.000Z';

const officer = {
  id: 'officer-1',
  name: 'Harpreet Kaur',
  email: 'harpreet.kaur@example.com',
};

const fieldSummary = {
  id: northPlot.id,
  name: northPlot.name,
  acres: northPlot.acres,
  farmerId: SAMPLE_FARMER.id,
};

export const SAMPLE_FIELD_VIEW: FarmerField = {
  ...northPlot,
  farmer: {
    id: SAMPLE_FARMER.id,
    name: SAMPLE_FARMER.name,
    accountNumber: SAMPLE_FARMER.accountNumber,
  },
  assignedOfficer: {
    ...officer,
    role: 'field_officer',
  },
};

export const SAMPLE_PLANTATION: Plantation = {
  id: 'plantation-1',
  fieldId: northPlot.id,
  varietyId: 'variety-lr',
  sizeId: 'size-seed',
  bagCount: 40,
  acresPlanted: '2.40',
  startDate: '2026-10-20',
  endDate: '2026-10-22',
  requisitionId: 'requisition-lr-1',
  mediaUrls: null,
  remarks: 'Lady Rosetta seed sown on the north plot.',
  createdById: officer.id,
  createdAt,
  updatedAt,
  field: fieldSummary,
  variety: { id: 'variety-lr', name: 'Lady Rosetta' },
  size: { id: 'size-seed', name: 'Seed' },
  requisition: { id: 'requisition-lr-1', status: 'APPROVED' },
  createdBy: officer,
};

export const SAMPLE_IRRIGATION: Irrigation = {
  id: 'irrigation-1',
  fieldId: northPlot.id,
  cycleNumber: 1,
  startDate: '2026-11-02',
  endDate: '2026-11-03',
  mediaUrls: null,
  remarks: 'First irrigation after emergence.',
  createdById: officer.id,
  createdAt: '2026-11-02T05:00:00.000Z',
  updatedAt,
  field: fieldSummary,
  createdBy: officer,
};

export const SAMPLE_ROUGING: Rouging = {
  id: 'rouging-1',
  fieldId: northPlot.id,
  startDate: '2026-11-18',
  endDate: '2026-11-19',
  virusInfectedPlantsRemoved: '12',
  offVarietyTypeRemoval: '4',
  mediaUrls: null,
  remarks: 'Removed virus-infected and off-type plants.',
  createdById: officer.id,
  createdAt: '2026-11-18T05:30:00.000Z',
  updatedAt,
  field: fieldSummary,
  createdBy: officer,
};

export const SAMPLE_STRIP_TEST: StripTestGroup = {
  id: 'strip-group-1',
  fieldId: northPlot.id,
  name: 'North plot pre-dehaulming',
  createdById: officer.id,
  createdAt: '2026-12-02T04:40:00.000Z',
  updatedAt,
  field: fieldSummary,
  createdBy: officer,
  stripTests: [
    {
      id: 'strip-1',
      groupId: 'strip-group-1',
      fieldId: northPlot.id,
      type: 'PRE_DEHAULMING',
      startDate: '2026-12-02',
      endDate: '2026-12-03',
      stripLength: '5',
      stripWidth: '1.2',
      numberOfPlants: 42,
      stemsPerPlant: 3,
      mediaUrls: null,
      remarks: 'Sample taken before haulm cutting.',
      createdById: officer.id,
      createdAt: '2026-12-02T04:40:00.000Z',
      updatedAt,
      tuberRecords: [
        {
          id: 'tuber-seed',
          stripTestId: 'strip-1',
          tuberSizeId: 'size-seed',
          quantity: 86,
          weightKg: '18.40',
          tuberSize: { id: 'size-seed', name: 'Seed' },
        },
        {
          id: 'tuber-goli',
          stripTestId: 'strip-1',
          tuberSizeId: 'size-goli',
          quantity: 24,
          weightKg: '6.10',
          tuberSize: { id: 'size-goli', name: 'Goli' },
        },
      ],
    },
  ],
};

export const SAMPLE_DEHAULMING: Dehaulming = {
  id: 'dehaulming-1',
  fieldId: northPlot.id,
  startDate: '2026-12-10',
  endDate: '2026-12-11',
  mediaUrls: null,
  remarks: 'Haulm cut after the strip test.',
  createdById: officer.id,
  createdAt: '2026-12-10T03:15:00.000Z',
  updatedAt,
  field: fieldSummary,
  createdBy: officer,
};

export const SAMPLE_FIELD_VISIT: FieldVisit = {
  id: 'visit-1',
  fieldId: northPlot.id,
  startDate: '2026-11-25',
  endDate: '2026-11-25',
  observations: 'Crop stand is even. A few plants still need rouging along the canal edge.',
  mediaUrls: null,
  createdById: officer.id,
  createdAt: '2026-11-25T06:00:00.000Z',
  updatedAt,
  field: fieldSummary,
  createdBy: officer,
};
