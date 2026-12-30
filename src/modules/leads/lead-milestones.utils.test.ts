import { describe, expect, it } from 'vitest';
import { milestoneOf } from './lead-milestones.utils';

const MILESTONES = {
  created_at: '2026-12-01T10:00:00.000Z',
  first_contact_at: '2026-12-02T10:00:00.000Z',
  first_booking_at: null,
  first_visit_at: null,
  first_drive_at: null,
  first_quote_at: '2026-12-05T10:00:00.000Z',
  sold_at: null,
};

describe('milestoneOf', () => {
  it('gives the day a step was reached first', () => {
    expect(milestoneOf(MILESTONES, 'contacted')).toBe(MILESTONES.first_contact_at);
    expect(milestoneOf(MILESTONES, 'numbers')).toBe(MILESTONES.first_quote_at);
  });

  it('gives nothing for a step not reached, a step of the dealership and a demo lead', () => {
    expect(milestoneOf(MILESTONES, 'visit')).toBeNull();
    expect(milestoneOf(MILESTONES, 'credit_check')).toBeNull();
    expect(milestoneOf(undefined, 'created')).toBeNull();
  });
});
