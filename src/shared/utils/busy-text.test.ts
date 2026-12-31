import { describe, expect, it } from 'vitest';
import { busyTextOf } from './busy-text';

describe('busyTextOf', () => {
  it.each([
    ['Create lead', 'Creating...'],
    ['Save', 'Saving...'],
    ['Add Inquiry', 'Adding...'],
    ['Log in', 'Logging in...'],
    ['Check out', 'Checking out...'],
  ])('%s', (label, busy) => {
    expect(busyTextOf(label)).toBe(busy);
  });
});
