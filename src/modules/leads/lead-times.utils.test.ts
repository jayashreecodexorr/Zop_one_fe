import { describe, expect, it } from 'vitest';
import { toLocal, toUtc, withTimes } from './lead-times.utils';

const LOCAL = '2026-12-30T10:00';

describe('withTimes', () => {
  it('sends every time with its time zone', () => {
    const body = withTimes(
      {
        next_action: { type: 'call', title: 'Call back', due_at: LOCAL },
        appointment: { appointment_type: 'test_drive', starts_at: LOCAL, ends_at: LOCAL },
        showroom: {
          action: 'check_out',
          had_test_drive: true,
          got_numbers: false,
          call_back_at: LOCAL,
        },
      },
      toUtc,
    );
    const utc = new Date(LOCAL).toISOString();
    expect(body.next_action?.due_at).toBe(utc);
    expect(body.appointment).toMatchObject({ starts_at: utc, ends_at: utc });
    expect(body.showroom).toMatchObject({ call_back_at: utc });
  });

  it('leaves the rest as it is: null removes the next action', () => {
    expect(withTimes({ next_action: null, showroom: { action: 'check_in' } }, toUtc)).toEqual({
      next_action: null,
      showroom: { action: 'check_in' },
    });
  });

  it('shows a saved time again as it was typed', () => {
    expect(toLocal(toUtc(LOCAL))).toBe(LOCAL);
  });
});
