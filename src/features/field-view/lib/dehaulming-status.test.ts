import { describe, expect, it } from 'vitest';
import { getDehaulmingStatus } from './dehaulming-status';

const plantations = [{ startDate: '2026-11-05' }];
const preStrip = {
  stripTests: [{ type: 'PRE_DEHAULMING' as const, startDate: '2026-12-30' }],
};

describe('getDehaulmingStatus', () => {
  it('needs a pre-dehaulming strip test first', () => {
    const postOnly = {
      stripTests: [{ type: 'POST_DEHAULMING' as const, startDate: '2027-02-13' }],
    };
    expect(
      getDehaulmingStatus({ plantations, stripTestGroups: [postOnly], dehaulmings: [] }),
    ).toEqual({ hasPreStripTest: false, awaitingDehaulming: false, latestDehaulmingId: null });
  });

  it('asks for the dehaulming date once the strip test is recorded', () => {
    expect(
      getDehaulmingStatus({ plantations, stripTestGroups: [preStrip], dehaulmings: [] }),
    ).toEqual({ hasPreStripTest: true, awaitingDehaulming: true, latestDehaulmingId: null });
  });

  it('uses the dehaulming pass that ended last', () => {
    const status = getDehaulmingStatus({
      plantations,
      stripTestGroups: [preStrip],
      dehaulmings: [
        { id: 'late', startDate: '2027-01-04', endDate: '2027-01-06' },
        { id: 'early', startDate: '2027-01-02', endDate: '2027-01-03' },
      ],
    });
    expect(status).toEqual({
      hasPreStripTest: true,
      awaitingDehaulming: false,
      latestDehaulmingId: 'late',
    });
  });

  it('ignores records from before the current planting', () => {
    expect(
      getDehaulmingStatus({
        plantations: [...plantations, { startDate: '2027-11-05' }],
        stripTestGroups: [preStrip],
        dehaulmings: [{ id: 'old', startDate: '2027-01-02', endDate: '2027-01-02' }],
      }),
    ).toEqual({ hasPreStripTest: false, awaitingDehaulming: false, latestDehaulmingId: null });
  });
});
